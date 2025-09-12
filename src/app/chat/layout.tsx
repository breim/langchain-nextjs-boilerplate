import { getConversations } from '@/actions/conversation'
import { ConversationList } from './_components/conversation-list'

export default async function ChatLayout({
  children,
  params
}: {
  children: React.ReactNode
  params: Promise<{ conversationId?: string }>
}) {
  const { conversationId } = await params
  const conversations = await getConversations()

  return (
    <div className="flex h-screen">
      <ConversationList
        conversations={conversations}
        currentConversationId={conversationId}
      />
      <div className="flex-1 flex flex-col">{children}</div>
    </div>
  )
}
