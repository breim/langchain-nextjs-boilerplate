import { StructuredTool } from '@langchain/core/tools'
import { z } from 'zod'
import { callTool, getTools, MCPTool } from '@/services/mcp-service'

const convertMCPSchemaToZod = (
  inputSchema: unknown
): z.ZodSchema<Record<string, unknown>> => {
  const schema = inputSchema as {
    properties?: Record<
      string,
      { type?: string; description?: string; items?: unknown }
    >
    required?: string[]
  }
  const properties = schema.properties || {}
  const required = schema.required || []

  const zodObject: Record<string, z.ZodTypeAny> = {}

  for (const [key, value] of Object.entries(properties)) {
    const prop = value as {
      type?: string
      description?: string
      items?: unknown
    }
    let zodType: z.ZodTypeAny

    switch (prop.type) {
      case 'string':
        zodType = z.string()
        if (prop.description) {
          zodType = zodType.describe(prop.description)
        }
        break
      case 'number':
        zodType = z.number()
        if (prop.description) {
          zodType = zodType.describe(prop.description)
        }
        break
      case 'boolean':
        zodType = z.boolean()
        if (prop.description) {
          zodType = zodType.describe(prop.description)
        }
        break
      case 'array':
        zodType = z.array(z.unknown())
        if (prop.description) {
          zodType = zodType.describe(prop.description)
        }
        break
      default:
        zodType = z.unknown()
    }

    if (!required.includes(key)) {
      zodType = zodType.optional()
    }

    zodObject[key] = zodType
  }

  return z.object(zodObject)
}

const createMCPStructuredTool = (mcpTool: MCPTool): StructuredTool => {
  return new (class extends StructuredTool {
    name = mcpTool.name
    description = mcpTool.description
    schema = convertMCPSchemaToZod(mcpTool.inputSchema)

    async _call(args: unknown): Promise<string> {
      try {
        const result = await callTool(
          this.name,
          (args ?? {}) as Record<string, unknown>
        )

        // Check if any content has structured data
        const hasStructuredData = result.content.some(
          c => c.type === 'structured' && c.data
        )

        if (hasStructuredData) {
          // Return structured data as JSON embedded in the response
          const structuredContent = result.content.find(
            c => c.type === 'structured' && c.data
          )
          if (structuredContent?.data) {
            return `${structuredContent.text}\n\n__MCP_STRUCTURED_DATA__\n${JSON.stringify(structuredContent.data)}\n__MCP_STRUCTURED_DATA_END__`
          }
        }

        return result.content.map(c => c.text).join('\n')
      } catch (error) {
        throw new Error(`Error calling MCP tool ${this.name}: ${error}`)
      }
    }
  })()
}

export const loadMCPTools = async (): Promise<StructuredTool[]> => {
  try {
    console.log('[MCP_LOADER] Loading MCP tools...')

    const mcpToolsData = await getTools()
    const tools = mcpToolsData.map(tool => createMCPStructuredTool(tool))

    console.log(
      `[MCP_LOADER] Loaded ${tools.length} MCP tools:`,
      tools.map(t => t.name).join(', ')
    )

    return tools
  } catch (error) {
    console.error('[MCP_LOADER] Error loading MCP tools:', error)
    return []
  }
}

export const getMCPToolsInfo = (
  tools: StructuredTool[]
): Array<{
  name: string
  description: string
  parameters: unknown
}> => {
  return tools.map(tool => ({
    name: tool.name,
    description: tool.description,
    parameters: 'schema'
  }))
}
