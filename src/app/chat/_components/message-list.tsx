'use client'

import { Message } from '@prisma/client'
import { User, Bot } from 'lucide-react'
import { StructuredMessageRenderer } from '@/components/structured-message-renderer'
import {
  PokemonStructuredData,
  PokemonBasicStructuredData
} from '@/services/mcp-service'

interface MessageListProps {
  messages: Message[]
}

function filterMCPData(content: string): string {
  return content
    .replace(/__MCP_STRUCTURED_DATA__[\s\S]*?__MCP_STRUCTURED_DATA_END__/g, '')
    .trim()
}

function extractStructuredData(content: string) {
  const mcpDataMatch = content.match(
    /__MCP_STRUCTURED_DATA__([\s\S]*?)__MCP_STRUCTURED_DATA_END__/
  )
  if (!mcpDataMatch) return null

  try {
    const jsonData = JSON.parse(mcpDataMatch[1].trim())
    return jsonData
  } catch {
    return null
  }
}

function createMCPResponse(
  structuredData: {
    type: 'pokemon' | 'pokemon_basic'
    payload: PokemonStructuredData | PokemonBasicStructuredData
  },
  textContent: string
) {
  return {
    content: [
      {
        type: 'structured' as const,
        text: textContent,
        data: structuredData
      }
    ]
  }
}

export function MessageList({ messages }: MessageListProps) {
  return (
    <div className="flex-1 space-y-4 overflow-y-auto p-4">
      {messages.map(message => {
        const structuredData = extractStructuredData(message.content)
        const filteredContent = filterMCPData(message.content)
        const hasPokemonData = structuredData?.type === 'pokemon'

        return (
          <div
            key={message.id}
            className={`flex items-start space-x-3 ${
              message.role === 'user' ? 'justify-end' : 'justify-start'
            }`}
          >
            {message.role === 'assistant' && (
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-blue-100">
                <Bot className="h-4 w-4 text-blue-600" />
              </div>
            )}

            <div
              className={`rounded-lg px-4 py-2 ${
                hasPokemonData
                  ? 'max-w-lg lg:max-w-2xl'
                  : 'max-w-xs lg:max-w-md'
              } ${
                message.role === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-900'
              }`}
            >
              {hasPokemonData ? (
                <div className="space-y-3">
                  <StructuredMessageRenderer
                    response={createMCPResponse(
                      structuredData,
                      filteredContent
                    )}
                  />
                </div>
              ) : (
                <p className="text-sm whitespace-pre-wrap">{filteredContent}</p>
              )}
              <p className="mt-1 text-xs opacity-70">
                {new Date(message?.createdAt).toUTCString()}
              </p>
            </div>

            {message.role === 'user' && (
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-gray-100">
                <User className="h-4 w-4 text-gray-600" />
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
