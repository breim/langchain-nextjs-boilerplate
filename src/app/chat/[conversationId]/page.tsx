import { getConversation } from '@/actions/conversation'
import { MessageList } from '../_components/message-list'
import { MessageInput } from '../_components/message-input'
import { notFound } from 'next/navigation'

interface ChatPageProps {
  params: Promise<{
    conversationId: string
  }>
}

export default async function ChatPage({ params }: ChatPageProps) {
  const { conversationId } = await params
  const conversation = await getConversation(conversationId)

  if (!conversation) {
    notFound()
  }

  return (
    <div className="flex-1 flex flex-col">
      <div className="border-b border-gray-200 p-4">
        <h1 className="text-lg font-semibold">{conversation.title}</h1>
      </div>

      <MessageList messages={conversation.messages} />
      <MessageInput conversationId={conversation.id} />
    </div>
  )
}
