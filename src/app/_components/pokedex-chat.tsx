'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  createConversation,
  getConversation,
  ConversationWithMessages
} from '@/actions/conversation'
import { sendMessage } from '@/actions/conversation'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'
import { parseMessageContent } from '@/lib/message-parser'
import {
  PokemonStructuredData,
  PokemonBasicStructuredData
} from '@/services/mcp-service'

interface PokedexChatProps {
  onPokemonFound?: (
    pokemonData: PokemonStructuredData | PokemonBasicStructuredData
  ) => void
}

export function PokedexChat({ onPokemonFound }: PokedexChatProps) {
  const [conversation, setConversation] =
    useState<ConversationWithMessages | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    initializeChat()
  }, [])

  const initializeChat = async () => {
    try {
      const newConversation = await createConversation({
        title: 'Pokedex Chat Session'
      })

      const fullConversation = await getConversation(newConversation.id)
      setConversation(fullConversation)
    } catch {
      toast.error('Failed to initialize chat')
    } finally {
      setIsLoading(false)
    }
  }

  const extractPokemonFromMessage = (content: string) => {
    const parsedMessage = parseMessageContent(content)

    if (parsedMessage.hasStructuredData && parsedMessage.structuredData) {
      const { type, payload } = parsedMessage.structuredData
      if (type === 'pokemon' || type === 'pokemon_basic') {
        return payload
      }
    }

    return null
  }

  const refreshConversation = useCallback(async () => {
    if (!conversation) return

    try {
      const updatedConversation = await getConversation(conversation.id)
      setConversation(updatedConversation)

      if (updatedConversation?.messages.length && onPokemonFound) {
        const lastMessage =
          updatedConversation.messages[updatedConversation.messages.length - 1]
        if (lastMessage.role === 'assistant') {
          const pokemonData = extractPokemonFromMessage(lastMessage.content)
          if (pokemonData) {
            onPokemonFound(pokemonData)
          }
        }
      }
    } catch (error) {
      console.error('Failed to refresh conversation:', error)
    }
  }, [conversation, onPokemonFound])

  useEffect(() => {
    if (conversation) {
      const interval = setInterval(refreshConversation, 2000)
      return () => clearInterval(interval)
    }
  }, [conversation, refreshConversation])

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center rounded-lg border-4 border-gray-800 bg-gray-100">
        <div className="font-mono text-gray-600">
          Initializing Pokedex Chat...
        </div>
      </div>
    )
  }

  if (!conversation) {
    return (
      <div className="flex h-full items-center justify-center rounded-lg border-4 border-gray-800 bg-gray-100">
        <div className="font-mono text-red-600">Failed to initialize chat</div>
      </div>
    )
  }

  return (
    <div className="flex h-full flex-col overflow-hidden bg-black font-mono text-xs text-green-400">
      <div className="border-b border-green-600 bg-gray-900 p-2 text-green-300">
        <div className="text-center text-xs font-bold">TERMINAL</div>
        <div className="text-center text-xs opacity-70">Ask about Pokemon</div>
      </div>

      <div className="flex-1 space-y-1 overflow-y-auto p-2">
        {conversation.messages.map(message => {
          const parsedMessage = parseMessageContent(message.content)
          const displayText = parsedMessage.text || message.content

          return (
            <div key={message.id} className="text-xs">
              <span
                className={
                  message.role === 'user' ? 'text-yellow-400' : 'text-green-400'
                }
              >
                {message.role === 'user' ? '> ' : '< '}
                {displayText.substring(0, 100)}
                {displayText.length > 100 ? '...' : ''}
              </span>
            </div>
          )
        })}
      </div>

      <div className="border-t border-green-600 p-2">
        <TerminalInput conversationId={conversation.id} />
      </div>
    </div>
  )
}

function TerminalInput({ conversationId }: { conversationId: string }) {
  const [message, setMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!message.trim() || isLoading) return

    const messageToSend = message.trim()
    setMessage('')
    setIsLoading(true)

    try {
      await sendMessage({
        content: messageToSend,
        conversationId
      })
      router.refresh()
    } catch {
      toast.error('Failed to send message')
      setMessage(messageToSend)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSend} className="flex items-center space-x-1">
      <span className="text-green-400">&gt;</span>
      <input
        value={message}
        onChange={e => setMessage(e.target.value)}
        placeholder="ask about pokemon..."
        className="flex-1 border-none bg-transparent font-mono text-xs text-green-400 placeholder-green-600 outline-none"
        disabled={isLoading}
      />
    </form>
  )
}
