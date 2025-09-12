'use client'

import { ConversationListContainer } from './_components/conversation-list-container'
import { useParams } from 'next/navigation'

export default function ChatLayout({
  children
}: {
  children: React.ReactNode
}) {
  const params = useParams()
  const conversationId = params.conversationId as string | undefined

  return (
    <div className="flex h-screen">
      <ConversationListContainer currentConversationId={conversationId} />
      <div className="flex-1 flex flex-col">{children}</div>
    </div>
  )
}
