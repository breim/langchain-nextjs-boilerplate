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
    <div className="flex h-screen w-64 flex-col border-r border-gray-200 bg-gray-50">
      <div className="border-b border-gray-200 p-4">
        <div className="h-8 w-full animate-pulse rounded bg-gray-200" />
      </div>
      <div className="flex-1 overflow-y-auto p-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="mb-2 w-full p-3">
            <div className="h-4 animate-pulse rounded bg-gray-200" />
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
    <div className="flex h-screen w-64 flex-col items-center justify-center border-r border-gray-200 bg-gray-50 p-4">
      <p className="mb-4 text-center text-sm text-red-500">{error}</p>
      <button
        onClick={onRetry}
        className="rounded bg-blue-500 px-4 py-2 text-white transition-colors hover:bg-blue-600"
      >
        Try Again
      </button>
    </div>
  )
}
