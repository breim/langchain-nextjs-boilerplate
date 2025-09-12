import { PrismaAdapter } from '@next-auth/prisma-adapter'
import { AuthOptions } from 'next-auth'
import { prisma } from './prisma'
import GoogleProvider from 'next-auth/providers/google'
// import { uploadImageFromUrl } from './s3'

const isProduction = process.env.NODE_ENV === 'development'

export const authOptions: AuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || ''
    }),
    {
      id: 'email',
      name: 'Email',
      type: 'email',
      server: {
        host: 'api.eu.mailgun.net',
        port: 443
      },
      from: process.env.MAILGUN_FROM_EMAIL || 'no-reply@yourapp.com',
      maxAge: 24 * 60 * 60,
      options: {},
      async sendVerificationRequest({ identifier, url }) {
        try {
          const domain = process.env.MAILGUN_DOMAIN
          const apiKey = process.env.MAILGUN_API_KEY

          if (!domain || !apiKey) {
            throw new Error('MAILGUN_DOMAIN and MAILGUN_API_KEY must be set')
          }

          const response = await fetch(
            `https://api.eu.mailgun.net/v3/${domain}/messages`,
            {
              method: 'POST',
              headers: {
                Authorization: `Basic ${Buffer.from(`api:${apiKey}`).toString('base64')}`,
                'Content-Type': 'application/x-www-form-urlencoded'
              },
              body: new URLSearchParams({
                from: `Your app <${process.env.MAILGUN_FROM_EMAIL || 'no-reply@gapdeck.com'}>`,
                to: identifier,
                subject: '✨ Your Sign-in Link',
                text: `Hello,\n\nClick the link below to sign in to your account:\n\n${url}\n\nIf you didn't request this email, you can safely ignore it.\n\nThis link is valid for 24 hours.`,
                html: `
                <div style="font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif; color: #1a1a1a; max-width: 600px; margin: 0 auto; background-color: #fafafa; padding: 40px 20px;">
                  <div style="background-color: #ffffff; border-radius: 8px; padding: 40px; box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);">
                    <div style="text-align: center; margin-bottom: 32px;">
                      <h1 style="color: #171717; font-size: 24px; font-weight: 600; margin: 0;">Your App - Change me</h1>
                    </div>
                    <h2 style="color: #1a1a1a; font-size: 20px; font-weight: 600; margin: 0 0 16px 0;">✨ Your sign-in link is ready</h2>
                    <p style="color: #6c757d; font-size: 16px; line-height: 1.5; margin: 0 0 24px 0;">Hello,</p>
                    <p style="color: #6c757d; font-size: 16px; line-height: 1.5; margin: 0 0 32px 0;">Click the button below to sign in to your account:</p>
                    <div style="text-align: center; margin: 32px 0;">
                      <a href="${url}" style="background-color: #3b82f6; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 500; font-size: 14px; display: inline-block; transition: background-color 0.2s;">Sign in to Your App</a>
                    </div>
                    <div style="border-top: 1px solid #e9ecef; margin-top: 32px; padding-top: 24px;">
                      <p style="font-size: 14px; color: #9ca3af; margin: 0 0 8px 0;">If you didn't request this email, you can safely ignore it.</p>
                      <p style="font-size: 14px; color: #9ca3af; margin: 0;">This link is valid for 24 hours.</p>
                    </div>
                  </div>
                </div>
              `
              })
            }
          )

          if (!response.ok) {
            const errorText = await response.text()
            throw new Error(
              `Mailgun API error: ${response.status} - ${errorText}`
            )
          }

          if (!isProduction) {
            console.log(
              'Email sent successfully via Mailgun API to:',
              identifier
            )
          }
        } catch (error) {
          console.error('Error sending email via Mailgun API:', error)

          if (!isProduction) {
            console.log('Magic link that would be sent:', url)
            console.log('For testing, copy and paste this link in the browser.')
          }

          throw new Error(`Failed to send email: ${error}`)
        }
      }
    }
  ],
  secret: process.env.NEXTAUTH_SECRET,
  session: {
    strategy: 'jwt'
  },
  pages: {
    signIn: '/auth/sign-in',
    verifyRequest: '/auth/verify-request'
  },
  callbacks: {
    async session({ session, token }) {
      if (token && session.user) {
        session.user.id = token.id as string
        session.user.name = token.name
        session.user.email = token.email
        session.user.image = token.picture
      }
      return session
    },
    async jwt({ token, user }) {
      let dbUser = await prisma.user.findFirst({
        where: {
          email: token.email
        }
      })

      if (!dbUser && token.email) {
        dbUser = await prisma.user.create({
          data: {
            email: token.email,
            name: token.name || token.email.split('@')[0],
            image: token.picture || null
          }
        })
      }

      if (!dbUser) {
        if (user) {
          token.id = user?.id
        }
        return token
      }

      // Update user data if needed (name or image from Google)
      const updateData: { name?: string; image?: string } = {}

      if (!dbUser.name && dbUser.email) {
        updateData.name = dbUser.email.split('@')[0]
      }

      // If this is a Google login and we have an image, upload to S3 and update
      // if (account?.provider === 'google' && token.picture && !dbUser.image) {
      //   try {
      //     const s3ImageUrl = await uploadImageFromUrl(
      //       token.picture as string,
      //       dbUser.id
      //     )
      //     updateData.image = s3ImageUrl
      //   } catch (error) {
      //     console.error('Failed to upload Google avatar to S3:', error)
      //     // Fallback to original Google image URL
      //     updateData.image = token.picture as string
      //   }
      // }

      if (Object.keys(updateData).length > 0) {
        await prisma.user.update({
          where: { id: dbUser.id },
          data: updateData
        })
      }

      return {
        id: dbUser.id,
        name: updateData.name || dbUser.name,
        email: dbUser.email,
        picture: updateData.image || dbUser.image || token.picture
      }
    },
    async redirect({ url, baseUrl }) {
      if (url === baseUrl || url === `${baseUrl}/`) {
        return `${baseUrl}/`
      }
      if (url.startsWith(baseUrl)) return url
      if (url.startsWith('/')) return new URL(url, baseUrl).toString()
      return `${baseUrl}/`
    }
  },
  debug: process.env.NODE_ENV === 'development'
}
