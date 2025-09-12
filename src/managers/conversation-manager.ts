import { ConversationSummaryBufferMemory } from 'langchain/memory'
import { StructuredTool } from '@langchain/core/tools'
import {
  ConversationAgent,
  ConversationAgentConfig
} from '@/agents/conversation-agent'
import * as memoryManager from './memory-manager'
import * as toolManager from './tool-manager'

const conversationAgents = new Map<string, ConversationAgent>()

export const getOrCreateAgent = async (
  conversationId: string
): Promise<ConversationAgent> => {
  if (!conversationAgents.has(conversationId)) {
    console.log(
      `[CONVERSATION_MANAGER] Creating new agent for conversation: ${conversationId}`
    )

    const toolsResult =
      await toolManager.getToolsForConversation(conversationId)
    const memory = memoryManager.getOrCreateMemory(conversationId)

    const config: ConversationAgentConfig = {
      conversationId,
      tools: toolsResult.allTools,
      memory: memory as ConversationSummaryBufferMemory,
      verbose: process.env.NODE_ENV === 'development'
    }

    const agent = new ConversationAgent(config)
    conversationAgents.set(conversationId, agent)

    console.log(
      `[CONVERSATION_MANAGER] Agent created with ${toolsResult.totalCount} tools`
    )
  }

  return conversationAgents.get(conversationId)!
}

export const executeMessage = async (
  conversationId: string,
  message: string
): Promise<string> => {
  const agent = await getOrCreateAgent(conversationId)
  return await agent.execute(message)
}

export const refreshConversationTools = async (
  conversationId: string
): Promise<void> => {
  console.log(
    `[CONVERSATION_MANAGER] Refreshing tools for conversation: ${conversationId}`
  )

  const toolsResult =
    await toolManager.refreshToolsForConversation(conversationId)
  const agent = conversationAgents.get(conversationId)

  if (agent) {
    await agent.refreshTools(toolsResult.allTools)
  }

  console.log(
    `[CONVERSATION_MANAGER] Tools refreshed with ${toolsResult.totalCount} tools`
  )
}

export const getToolsInfo = (
  conversationId: string
): Array<{ name: string; description: string }> => {
  const agent = conversationAgents.get(conversationId)
  return agent?.getToolsInfo() || toolManager.getToolsInfo(conversationId)
}

export const getAvailableTools = (conversationId: string): StructuredTool[] => {
  return toolManager.getAvailableTools(conversationId)
}

export const clearConversation = (conversationId: string): void => {
  console.log(`[CONVERSATION_MANAGER] Clearing conversation: ${conversationId}`)
  conversationAgents.delete(conversationId)
  memoryManager.clearConversationMemory(conversationId)
  toolManager.clearToolsCache(conversationId)
}

export const hasConversation = (conversationId: string): boolean => {
  return conversationAgents.has(conversationId)
}

export const getConversationDebugInfo = async (
  conversationId: string
): Promise<{
  hasAgent: boolean
  hasMemory: boolean
  hasTools: boolean
  toolsCount: number
  toolsNames: string[]
  memoryBuffer: string
}> => {
  const hasAgent = hasConversation(conversationId)
  const hasMemory = memoryManager.hasConversation(conversationId)
  const hasTools = toolManager.hasToolsForConversation(conversationId)
  const toolsCount = toolManager.getToolsCount(conversationId)
  const tools = toolManager.getAvailableTools(conversationId)
  const memoryBuffer = await memoryManager.getMemoryHistory(conversationId)

  return {
    hasAgent,
    hasMemory,
    hasTools,
    toolsCount,
    toolsNames: tools.map(t => t.name),
    memoryBuffer
  }
}
