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
    <div className="w-64 h-screen bg-gray-50 border-r border-gray-200 flex flex-col">
      <div className="p-4 border-b border-gray-200">
        <Link href="/chat/new">
          <Button className="w-full" size="sm">
            <Plus className="w-4 h-4 mr-2" />
            New Chat
          </Button>
        </Link>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {conversations.length === 0 ? (
          <div className="text-center text-gray-500 text-sm mt-8">
            No conversations yet
          </div>
        ) : (
          conversations.map(conversation => (
            <Link
              key={conversation.id}
              href={`/chat/${conversation.id}`}
              className={`block w-full p-3 mb-2 rounded-lg text-left hover:bg-gray-100 transition-colors group ${
                currentConversationId === conversation.id
                  ? 'bg-blue-50 border border-blue-200'
                  : 'border border-transparent'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center flex-1 min-w-0">
                  <MessageCircle className="w-4 h-4 mr-2 text-gray-500 flex-shrink-0" />
                  <span className="text-sm font-medium truncate">
                    {conversation.title}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity"
                  onClick={e => handleDelete(conversation.id, e)}
                >
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  )
}
