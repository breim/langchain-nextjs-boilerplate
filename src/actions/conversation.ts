'use server'

import { prisma } from '@/lib/prisma'
import { conversationSchema, messageSchema } from '@/schemas/conversation'
import { revalidatePath } from 'next/cache'
import { langchainService } from '@/services/langchain-service'
import { Conversation, Message } from '@prisma/client'

export type ConversationWithMessages = Conversation & {
  messages: Message[]
}

export async function getConversations(): Promise<Conversation[]> {
  return await prisma.conversation.findMany({
    orderBy: { updatedAt: 'desc' }
  })
}

export async function getConversation(
  id: string
): Promise<ConversationWithMessages | null> {
  const conversation = await prisma.conversation.findUnique({
    where: { id },
    include: {
      messages: {
        orderBy: { createdAt: 'asc' }
      }
    }
  })

  if (conversation) {
    await langchainService.initializeConversationWithHistory(
      id,
      conversation.messages.map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
        timestamp: msg.createdAt
      }))
    )
  }

  return conversation
}

export async function createConversation(data: { title: string }) {
  const validatedData = conversationSchema.parse(data)

  // Default user, will create it on future
  const defaultUser = await prisma.user.upsert({
    where: { email: 'default@example.com' },
    update: {},
    create: {
      email: 'default@example.com',
      name: 'Default User'
    }
  })

  const conversation = await prisma.conversation.create({
    data: {
      title: validatedData.title,
      userId: defaultUser.id
    }
  })

  revalidatePath('/chat')
  return conversation
}

export async function sendMessage(data: {
  content: string
  conversationId: string
}) {
  const validatedData = messageSchema.parse(data)

  await prisma.message.create({
    data: {
      content: validatedData.content,
      role: 'user',
      conversationId: validatedData.conversationId
    }
  })

  try {
    const aiResponse = await langchainService.sendMessage(
      validatedData.conversationId,
      validatedData.content
    )

    await prisma.message.create({
      data: {
        content: aiResponse,
        role: 'assistant',
        conversationId: validatedData.conversationId
      }
    })

    await prisma.conversation.update({
      where: { id: validatedData.conversationId },
      data: { updatedAt: new Date() }
    })

    revalidatePath(`/chat/${validatedData.conversationId}`)
    return { success: true, response: aiResponse }
  } catch (error) {
    console.error('Error sending message:', error)
    throw new Error('Failed to send message')
  }
}

export async function deleteConversation(id: string) {
  await prisma.conversation.delete({
    where: { id }
  })

  langchainService.clearConversationMemory(id)
  revalidatePath('/chat')
}
