'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Send } from 'lucide-react'
import { sendMessage } from '@/actions/conversation'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

interface MessageInputProps {
  conversationId: string
}

export function MessageInput({ conversationId }: MessageInputProps) {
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
    <div className="border-t border-gray-200 p-4">
      <form onSubmit={handleSend} className="flex space-x-2">
        <Input
          value={message}
          onChange={e => setMessage(e.target.value)}
          placeholder="Type your message..."
          className="flex-1"
          disabled={isLoading}
        />
        <Button type="submit" disabled={!message.trim() || isLoading}>
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  )
}
