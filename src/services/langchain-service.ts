import { ChatOpenAI } from '@langchain/openai'
import { HumanMessage } from '@langchain/core/messages'
import { StructuredTool } from '@langchain/core/tools'
import * as conversationManager from '@/managers/conversation-manager'
import * as memoryManager from '@/managers/memory-manager'

export type { ChatMessage } from '@/managers/memory-manager'

const llm = new ChatOpenAI({
  modelName: 'gpt-4o-mini',
  temperature: 0.7,
  openAIApiKey: process.env.OPENAI_API_KEY
})

export const initializeConversationWithHistory = async (
  conversationId: string,
  messages: memoryManager.ChatMessage[]
): Promise<void> => {
  return await memoryManager.initializeConversationWithHistory(
    conversationId,
    messages
  )
}

export const sendMessage = async (
  conversationId: string,
  message: string
): Promise<string> => {
  try {
    console.log(
      `[LANGCHAIN_SERVICE] Processing message for conversation: ${conversationId}`
    )

    const response = await conversationManager.executeMessage(
      conversationId,
      message
    )

    console.log(`[LANGCHAIN_SERVICE] Message processed successfully`)
    return response
  } catch (error) {
    console.error(`❌ [LANGCHAIN_SERVICE] Error processing message:`, error)

    try {
      console.log(`[LANGCHAIN_SERVICE] Attempting fallback response`)
      const summary = await memoryManager.getMemoryHistory(conversationId)
      const response = await llm.invoke([
        new HumanMessage(`Previous context: ${summary}\n\nUser: ${message}`)
      ])
      return response.content as string
    } catch (fallbackError) {
      console.error(
        `❌ [LANGCHAIN_SERVICE] Fallback also failed:`,
        fallbackError
      )
      throw new Error('Failed to process message with both agent and fallback')
    }
  }
}

export const getConversationSummary = async (
  conversationId: string
): Promise<string> => {
  return await memoryManager.getConversationSummary(conversationId)
}

export const clearConversationMemory = (conversationId: string): void => {
  conversationManager.clearConversation(conversationId)
}

export const refreshConversationTools = async (
  conversationId: string
): Promise<void> => {
  await conversationManager.refreshConversationTools(conversationId)
}

export const getAvailableTools = (conversationId: string): StructuredTool[] => {
  return conversationManager.getAvailableTools(conversationId)
}

export const getToolsInfo = (
  conversationId: string
): Array<{ name: string; description: string }> => {
  return conversationManager.getToolsInfo(conversationId)
}

export const debugConversation = async (
  conversationId: string
): Promise<{
  hasAgent: boolean
  hasMemory: boolean
  hasTools: boolean
  toolsCount: number
  toolsNames: string[]
  memoryBuffer: string
}> => {
  return await conversationManager.getConversationDebugInfo(conversationId)
}

export const langchainService = {
  initializeConversationWithHistory,
  sendMessage,
  getConversationSummary,
  clearConversationMemory,
  refreshConversationTools,
  getAvailableTools,
  getToolsInfo,
  debugConversation
}
