import { StructuredTool } from '@langchain/core/tools'
import { loadMCPTools } from './mcp-tool-loader'

export interface ToolLoadResult {
  mcpTools: StructuredTool[]
  allTools: StructuredTool[]
  totalCount: number
}

export async function loadAllToolsForConversation(
  conversationId?: string
): Promise<ToolLoadResult> {
  console.log(
    `[TOOL_AGGREGATOR] Loading tools for conversation: ${conversationId || 'general'}`
  )

  const allTools: StructuredTool[] = []

  // Load MCP Tools
  const mcpTools = await loadMCPTools()
  allTools.push(...mcpTools)

  // Load other tools in the future:
  // const dbTools = await loadDatabaseTools()
  // const apiTools = await loadAPITools()
  // const knowledgeBaseTools = await loadKnowledgeBaseTools(conversationId)
  // allTools.push(...dbTools, ...apiTools, ...knowledgeBaseTools)

  console.log(`[TOOL_AGGREGATOR] Total tools loaded: ${allTools.length}`)

  return {
    mcpTools,
    allTools,
    totalCount: allTools.length
  }
}

export function getToolsSummary(tools: StructuredTool[]): string {
  if (tools.length === 0) {
    return 'No tools available.'
  }

  return `Available tools (${tools.length}):
${tools.map(tool => `- ${tool.name}: ${tool.description}`).join('\n')}`
}
