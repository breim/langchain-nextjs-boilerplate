import { z } from 'zod'

export const conversationSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100, 'Title too long')
})

export const messageSchema = z.object({
  content: z.string().min(1, 'Message content is required'),
  conversationId: z.string().min(1, 'Conversation ID is required')
})

export type ConversationFormData = z.infer<typeof conversationSchema>
export type MessageFormData = z.infer<typeof messageSchema>
