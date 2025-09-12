import { BufferMemory, ConversationSummaryBufferMemory } from 'langchain/memory'
import { InMemoryChatMessageHistory } from '@langchain/core/chat_history'
import { ChatOpenAI } from '@langchain/openai'
import { HumanMessage } from '@langchain/core/messages'
import { StructuredTool } from '@langchain/core/tools'

import {
  loadAllToolsForConversation,
  ToolLoadResult
} from '@/tools/tool-aggregator'
import {
  ConversationAgent,
  ConversationAgentConfig
} from '@/agents/conversation-agent'

export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export class LangChainService {
  private llm: ChatOpenAI
  private conversationMemories: Map<string, BufferMemory> = new Map()
  private conversationAgents: Map<string, ConversationAgent> = new Map()
  private toolsCache: Map<string, ToolLoadResult> = new Map()

  constructor() {
    this.llm = new ChatOpenAI({
      modelName: 'gpt-4o-mini',
      temperature: 0.7,
      openAIApiKey: process.env.OPENAI_API_KEY
    })
  }

  private getOrCreateMemory(conversationId: string): BufferMemory {
    if (!this.conversationMemories.has(conversationId)) {
      const memory = new BufferMemory({
        chatHistory: new InMemoryChatMessageHistory(),
        memoryKey: 'chat_history',
        inputKey: 'input',
        outputKey: 'output',
        returnMessages: true
      })
      this.conversationMemories.set(conversationId, memory)
    }
    return this.conversationMemories.get(conversationId)!
  }

  private async getOrCreateAgent(
    conversationId: string
  ): Promise<ConversationAgent> {
    if (!this.conversationAgents.has(conversationId)) {
      console.log(
        `[LANGCHAIN_SERVICE] Creating new agent for conversation: ${conversationId}`
      )

      const toolsResult = await loadAllToolsForConversation(conversationId)

      this.toolsCache.set(conversationId, toolsResult)

      const memory = this.getOrCreateMemory(conversationId)
      const config: ConversationAgentConfig = {
        conversationId,
        tools: toolsResult.allTools,
        memory: memory as ConversationSummaryBufferMemory,
        verbose: process.env.NODE_ENV === 'development'
      }

      const agent = new ConversationAgent(config)
      this.conversationAgents.set(conversationId, agent)

      console.log(
        `[LANGCHAIN_SERVICE] Agent created with ${toolsResult.totalCount} tools`
      )
    }

    return this.conversationAgents.get(conversationId)!
  }

  async initializeConversationWithHistory(
    conversationId: string,
    messages: ChatMessage[]
  ): Promise<void> {
    console.log(
      `[LANGCHAIN_SERVICE] Initializing conversation ${conversationId} with ${messages.length} messages`
    )

    const memory = this.getOrCreateMemory(conversationId)
    await memory.clear()
    for (const message of messages) {
      await memory.chatHistory.addMessage(
        message.role === 'user'
          ? new HumanMessage(message.content)
          : new HumanMessage(message.content)
      )
    }

    console.log(`[LANGCHAIN_SERVICE] Conversation history initialized`)
  }

  async sendMessage(conversationId: string, message: string): Promise<string> {
    try {
      console.log(
        `[LANGCHAIN_SERVICE] Processing message for conversation: ${conversationId}`
      )

      const agent = await this.getOrCreateAgent(conversationId)
      const response = await agent.execute(message)

      console.log(`[LANGCHAIN_SERVICE] Message processed successfully`)
      return response
    } catch (error) {
      console.error(`❌ [LANGCHAIN_SERVICE] Error processing message:`, error)

      try {
        console.log(`[LANGCHAIN_SERVICE] Attempting fallback response`)
        const memory = this.getOrCreateMemory(conversationId)
        const history = await memory.chatHistory.getMessages()
        const summary = history
          .map(m => (typeof m.content === 'string' ? m.content : ''))
          .join('\n')
        const response = await this.llm.invoke([
          new HumanMessage(`Previous context: ${summary}\n\nUser: ${message}`)
        ])
        return response.content as string
      } catch (fallbackError) {
        console.error(
          `❌ [LANGCHAIN_SERVICE] Fallback also failed:`,
          fallbackError
        )
        throw new Error(
          'Failed to process message with both agent and fallback'
        )
      }
    }
  }

  async getConversationSummary(conversationId: string): Promise<string> {
    const memory = this.getOrCreateMemory(conversationId)
    const history = await memory.chatHistory.getMessages()
    return history
      .map(m => (typeof m.content === 'string' ? m.content : ''))
      .join('\n')
  }

  clearConversationMemory(conversationId: string): void {
    console.log(
      `[LANGCHAIN_SERVICE] Clearing memory for conversation: ${conversationId}`
    )
    this.conversationMemories.delete(conversationId)
    this.conversationAgents.delete(conversationId)
    this.toolsCache.delete(conversationId)
  }

  async refreshConversationTools(conversationId: string): Promise<void> {
    console.log(
      `[LANGCHAIN_SERVICE] Refreshing tools for conversation: ${conversationId}`
    )

    const toolsResult = await loadAllToolsForConversation(conversationId)
    this.toolsCache.set(conversationId, toolsResult)

    const agent = this.conversationAgents.get(conversationId)
    if (agent) {
      await agent.refreshTools(toolsResult.allTools)
    }

    console.log(
      `[LANGCHAIN_SERVICE] Tools refreshed with ${toolsResult.totalCount} tools`
    )
  }

  getAvailableTools(conversationId: string): StructuredTool[] {
    const toolsCache = this.toolsCache.get(conversationId)
    return toolsCache?.allTools || []
  }

  getToolsInfo(
    conversationId: string
  ): Array<{ name: string; description: string }> {
    const agent = this.conversationAgents.get(conversationId)
    return agent?.getToolsInfo() || []
  }

  // Method to use in development/debug
  async debugConversation(conversationId: string): Promise<{
    memoryBuffer: string
    toolsCount: number
    toolsNames: string[]
  }> {
    const memory = this.getOrCreateMemory(conversationId)
    const tools = this.getAvailableTools(conversationId)

    return {
      memoryBuffer: (await memory.chatHistory.getMessages())
        .map(m => (typeof m.content === 'string' ? m.content : ''))
        .join('\n'),
      toolsCount: tools.length,
      toolsNames: tools.map(t => t.name)
    }
  }
}

export const langchainService = new LangChainService()
