import { Button } from '@/components/ui/button'
import { MessageCircle } from 'lucide-react'
import Link from 'next/link'

export default function ChatPage() {
  return (
    <div className="flex flex-1 items-center justify-center bg-gray-50">
      <div className="text-center">
        <MessageCircle className="mx-auto mb-4 h-16 w-16 text-gray-400" />
        <h2 className="mb-2 text-xl font-semibold text-gray-600">
          Welcome to AI Chat
        </h2>
        <p className="mb-6 text-gray-500">
          Start a new conversation or select an existing one
        </p>
        <Link href="/chat/new">
          <Button>Start New Chat</Button>
        </Link>
      </div>
    </div>
  )
}
