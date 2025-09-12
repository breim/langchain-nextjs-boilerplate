import { BufferMemory } from 'langchain/memory'
import { InMemoryChatMessageHistory } from '@langchain/core/chat_history'
import { HumanMessage, AIMessage } from '@langchain/core/messages'

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

const conversationMemories = new Map<string, BufferMemory>()

export const getOrCreateMemory = (conversationId: string): BufferMemory => {
  if (!conversationMemories.has(conversationId)) {
    const memory = new BufferMemory({
      chatHistory: new InMemoryChatMessageHistory(),
      memoryKey: 'chat_history',
      inputKey: 'input',
      outputKey: 'output',
      returnMessages: true
    })
    conversationMemories.set(conversationId, memory)
    console.log(
      `[MEMORY_SERVICE] Created new memory for conversation: ${conversationId}`
    )
  }
  return conversationMemories.get(conversationId)!
}

export const initializeConversationWithHistory = async (
  conversationId: string,
  messages: ChatMessage[]
): Promise<void> => {
  console.log(
    `[MEMORY_SERVICE] Initializing conversation ${conversationId} with ${messages.length} messages`
  )

  const memory = getOrCreateMemory(conversationId)
  await memory.clear()

  for (const message of messages) {
    await memory.chatHistory.addMessage(
      message.role === 'user'
        ? new HumanMessage(message.content)
        : new AIMessage(message.content)
    )
  }

  console.log(`[MEMORY_SERVICE] Conversation history initialized`)
}

export const getConversationSummary = async (
  conversationId: string
): Promise<string> => {
  const memory = getOrCreateMemory(conversationId)
  const history = await memory.chatHistory.getMessages()
  return history
    .map(m => (typeof m.content === 'string' ? m.content : ''))
    .join('\n')
}

export const clearConversationMemory = (conversationId: string): void => {
  console.log(
    `[MEMORY_SERVICE] Clearing memory for conversation: ${conversationId}`
  )
  conversationMemories.delete(conversationId)
}

export const getMemoryHistory = async (
  conversationId: string
): Promise<string> => {
  const memory = getOrCreateMemory(conversationId)
  const history = await memory.chatHistory.getMessages()
  return history
    .map(m => (typeof m.content === 'string' ? m.content : ''))
    .join('\n')
}

export const hasConversation = (conversationId: string): boolean => {
  return conversationMemories.has(conversationId)
}
