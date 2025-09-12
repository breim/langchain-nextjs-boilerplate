import { StructuredTool } from '@langchain/core/tools'
import {
  loadAllToolsForConversation,
  ToolLoadResult
} from '@/tools/tool-aggregator'

const toolsCache = new Map<string, ToolLoadResult>()

export const getToolsForConversation = async (
  conversationId: string
): Promise<ToolLoadResult> => {
  if (!toolsCache.has(conversationId)) {
    console.log(
      `[TOOL_SERVICE] Loading tools for conversation: ${conversationId}`
    )

    const toolsResult = await loadAllToolsForConversation(conversationId)
    toolsCache.set(conversationId, toolsResult)

    console.log(
      `[TOOL_SERVICE] Loaded ${toolsResult.totalCount} tools for conversation: ${conversationId}`
    )
  }

  return toolsCache.get(conversationId)!
}

export const refreshToolsForConversation = async (
  conversationId: string
): Promise<ToolLoadResult> => {
  console.log(
    `[TOOL_SERVICE] Refreshing tools for conversation: ${conversationId}`
  )

  const toolsResult = await loadAllToolsForConversation(conversationId)
  toolsCache.set(conversationId, toolsResult)

  console.log(
    `[TOOL_SERVICE] Tools refreshed with ${toolsResult.totalCount} tools`
  )

  return toolsResult
}

export const getAvailableTools = (conversationId: string): StructuredTool[] => {
  const cachedTools = toolsCache.get(conversationId)
  return cachedTools?.allTools || []
}

export const getToolsInfo = (
  conversationId: string
): Array<{ name: string; description: string }> => {
  const tools = getAvailableTools(conversationId)
  return tools.map(tool => ({
    name: tool.name,
    description: tool.description
  }))
}

export const clearToolsCache = (conversationId: string): void => {
  console.log(
    `[TOOL_SERVICE] Clearing tools cache for conversation: ${conversationId}`
  )
  toolsCache.delete(conversationId)
}

export const hasToolsForConversation = (conversationId: string): boolean => {
  return toolsCache.has(conversationId)
}

export const getToolsCount = (conversationId: string): number => {
  const cachedTools = toolsCache.get(conversationId)
  return cachedTools?.totalCount || 0
}
