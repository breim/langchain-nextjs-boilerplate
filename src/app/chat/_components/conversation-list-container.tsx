'use client'

import { useState, useEffect } from 'react'
import { Conversation } from '@prisma/client'
import { getConversations } from '@/actions/conversation'
import { ConversationList } from './conversation-list'

interface ConversationListContainerProps {
  currentConversationId?: string
}

export function ConversationListContainer({
  currentConversationId
}: ConversationListContainerProps) {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadConversations() {
      try {
        setLoading(true)
        const data = await getConversations()
        setConversations(data)
      } catch (err) {
        setError('Failed to load conversations')
        console.error('Error loading conversations:', err)
      } finally {
        setLoading(false)
      }
    }

    loadConversations()
  }, [])

  const handleConversationDeleted = (deletedId: string) => {
    setConversations(prev => prev.filter(conv => conv.id !== deletedId))
  }

  const handleConversationCreated = (newConversation: Conversation) => {
    setConversations(prev => [newConversation, ...prev])
  }

  if (loading) {
    return <ConversationListSkeleton />
  }

  if (error) {
    return (
      <ConversationListError
        error={error}
        onRetry={() => window.location.reload()}
      />
    )
  }

  return (
    <ConversationList
      conversations={conversations}
      currentConversationId={currentConversationId}
      onConversationDeleted={handleConversationDeleted}
      onConversationCreated={handleConversationCreated}
    />
  )
}

function ConversationListSkeleton() {
  return (
    <div className="w-64 h-screen bg-gray-50 border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <div className="w-full h-8 bg-gray-200 rounded animate-pulse" />
      </div>
      <div className="flex-1 overflow-y-auto p-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="w-full p-3 mb-2">
            <div className="h-4 bg-gray-200 rounded animate-pulse" />
          </div>
        ))}
      </div>
    </div>
  )
}

function ConversationListError({
  error,
  onRetry
}: {
  error: string
  onRetry: () => void
}) {
  return (
    <div className="w-64 h-screen bg-gray-50 border-r border-gray-200 flex flex-col items-center justify-center p-4">
      <p className="text-red-500 text-sm mb-4 text-center">{error}</p>
      <button
        onClick={onRetry}
        className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors"
      >
        Try Again
      </button>
    </div>
  )
}
