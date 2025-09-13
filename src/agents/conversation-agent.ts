import { AgentExecutor, createStructuredChatAgent } from 'langchain/agents'
import { ChatPromptTemplate } from '@langchain/core/prompts'
import { pull } from 'langchain/hub'
import { ChatOpenAI } from '@langchain/openai'
import { StructuredTool } from '@langchain/core/tools'
import { ConversationSummaryBufferMemory } from 'langchain/memory'

export interface ConversationAgentConfig {
  conversationId: string
  tools: StructuredTool[]
  memory: ConversationSummaryBufferMemory
  systemPrompt?: string
  verbose?: boolean
}

export class ConversationAgent {
  private executor: AgentExecutor | null = null
  private config: ConversationAgentConfig

  constructor(config: ConversationAgentConfig) {
    this.config = config
  }

  private async createAgent(): Promise<AgentExecutor> {
    const llm = new ChatOpenAI({
      modelName: 'gpt-4o-mini',
      temperature: 0.7,
      openAIApiKey: process.env.OPENAI_API_KEY
    })

    const prompt = await pull<ChatPromptTemplate>(
      'hwchase17/structured-chat-agent'
    )

    const agent = await createStructuredChatAgent({
      llm,
      tools: this.config.tools,
      prompt
    })

    return new AgentExecutor({
      agent,
      tools: this.config.tools,
      memory: this.config.memory,
      verbose: this.config.verbose || process.env.NODE_ENV === 'development',
      maxIterations: 10,
      returnIntermediateSteps: true
    })
  }

  async execute(input: string): Promise<string> {
    try {
      if (!this.executor) {
        console.log(
          `[AGENT] Creating new agent for conversation ${this.config.conversationId}`
        )
        this.executor = await this.createAgent()
      }

      console.log(`[AGENT] Executing with ${this.config.tools.length} tools`)

      const response = await this.executor.invoke({ input })

      // Check if the response contains structured data markers from intermediate steps
      let finalOutput = response.output

      if (response.intermediateSteps && response.intermediateSteps.length > 0) {
        // Look for structured data in the tool responses
        for (const step of response.intermediateSteps) {
          if (step.observation && typeof step.observation === 'string') {
            if (step.observation.includes('__MCP_STRUCTURED_DATA__')) {
              // Extract structured data from tool response and append to final output
              const structuredMatch = step.observation.match(
                /__MCP_STRUCTURED_DATA__([\s\S]*?)__MCP_STRUCTURED_DATA_END__/
              )
              if (structuredMatch) {
                finalOutput = `${response.output}\n\n__MCP_STRUCTURED_DATA__\n${structuredMatch[1]}\n__MCP_STRUCTURED_DATA_END__`
                break
              }
            }
          }
        }
      }

      return finalOutput
    } catch (error) {
      console.error(
        `[AGENT] Error in conversation ${this.config.conversationId}:`,
        error
      )
      throw new Error(`Failed to process message: ${error}`)
    }
  }

  async refreshTools(newTools: StructuredTool[]): Promise<void> {
    console.log(
      `[AGENT] Refreshing tools for conversation ${this.config.conversationId}`
    )
    this.config.tools = newTools
    this.executor = null // Force recreation with new tools
  }

  getToolsInfo(): Array<{ name: string; description: string }> {
    return this.config.tools.map(tool => ({
      name: tool.name,
      description: tool.description
    }))
  }
}
