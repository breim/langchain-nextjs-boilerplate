import { Button } from '@/components/ui/button'
import { MessageCircle } from 'lucide-react'
import Link from 'next/link'

export default function ChatPage() {
  return (
    <div className="flex-1 flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <MessageCircle className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-600 mb-2">
          Welcome to AI Chat
        </h2>
        <p className="text-gray-500 mb-6">
          Start a new conversation or select an existing one
        </p>
        <Link href="/chat/new">
          <Button>Start New Chat</Button>
        </Link>
      </div>
    </div>
  )
}
