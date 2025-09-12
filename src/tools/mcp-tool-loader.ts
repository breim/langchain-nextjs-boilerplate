import { StructuredTool } from '@langchain/core/tools'
import { z } from 'zod'
import { mcpService, MCPTool } from '@/services/mcp-service'

class MCPStructuredTool extends StructuredTool {
  name: string
  description: string
  schema: z.ZodSchema<Record<string, unknown>>
  private mcpTool: MCPTool

  constructor(mcpTool: MCPTool) {
    super()
    this.mcpTool = mcpTool
    this.name = mcpTool.name
    this.description = mcpTool.description

    this.schema = this.convertMCPSchemaToZod(mcpTool.inputSchema)
  }

  private convertMCPSchemaToZod(
    inputSchema: unknown
  ): z.ZodSchema<Record<string, unknown>> {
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

  async _call(args: unknown): Promise<string> {
    try {
      const result = await mcpService.callTool(
        this.name,
        (args ?? {}) as Record<string, unknown>
      )
      return result.content.map(c => c.text).join('\n')
    } catch (error) {
      throw new Error(`Error calling MCP tool ${this.name}: ${error}`)
    }
  }
}

export async function loadMCPTools(): Promise<StructuredTool[]> {
  try {
    console.log('[MCP_LOADER] Loading MCP tools...')

    const mcpToolsData = await mcpService.getTools()
    const tools = mcpToolsData.map(tool => new MCPStructuredTool(tool))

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

export function getMCPToolsInfo(tools: StructuredTool[]): Array<{
  name: string
  description: string
  parameters: unknown
}> {
  return tools.map(tool => ({
    name: tool.name,
    description: tool.description,
    parameters: 'schema'
  }))
}
