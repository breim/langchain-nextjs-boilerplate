'use client'

import { Conversation } from '@prisma/client'
import { Button } from '@/components/ui/button'
import { Plus, MessageCircle, Trash2 } from 'lucide-react'
import Link from 'next/link'
import { deleteConversation } from '@/actions/conversation'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface ConversationListProps {
  conversations: Conversation[]
  currentConversationId?: string
  onConversationDeleted?: (id: string) => void
  onConversationCreated?: (conversation: Conversation) => void
}

export function ConversationList({
  conversations,
  currentConversationId,
  onConversationDeleted
}: ConversationListProps) {
  const router = useRouter()

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()

    try {
      await deleteConversation(id)
      onConversationDeleted?.(id)
      toast.success('Conversation deleted')

      if (currentConversationId === id) {
        router.push('/chat')
      }
    } catch {
      toast.error('Failed to delete conversation')
    }
  }

  return (
    <div className="flex h-screen w-64 flex-col border-r border-gray-200 bg-gray-50">
      <div className="border-b border-gray-200 p-4">
        <Link href="/chat/new">
          <Button className="w-full" size="sm">
            <Plus className="mr-2 h-4 w-4" />
            New Chat
          </Button>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {conversations.length === 0 ? (
          <div className="mt-8 text-center text-sm text-gray-500">
            No conversations yet
          </div>
        ) : (
          conversations.map(conversation => (
            <Link
              key={conversation.id}
              href={`/chat/${conversation.id}`}
              className={`group mb-2 block w-full rounded-lg p-3 text-left transition-colors hover:bg-gray-100 ${
                currentConversationId === conversation.id
                  ? 'border border-blue-200 bg-blue-50'
                  : 'border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex min-w-0 flex-1 items-center">
                  <MessageCircle className="mr-2 h-4 w-4 flex-shrink-0 text-gray-500" />
                  <span className="truncate text-sm font-medium">
                    {conversation.title}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 transition-opacity group-hover:opacity-100"
                  onClick={e => handleDelete(conversation.id, e)}
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}
