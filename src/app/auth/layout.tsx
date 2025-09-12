import { Card, CardContent } from '@/components/ui/card'
import { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import Image from 'next/image'

interface AuthLayoutProps {
  children: ReactNode
  isModal?: boolean
}

export default function AuthLayout({
  children,
  isModal = false
}: AuthLayoutProps) {
  const containerClasses = isModal
    ? 'overflow-hidden border-0 shadow-none'
    : 'bg-muted flex min-h-svh flex-col items-center justify-center p-6 md:p-10'

  const cardWrapperClasses = isModal ? '' : 'w-full max-w-sm md:max-w-4xl'

  const cardClasses = 'overflow-hidden p-0'

  return (
    <div className={`${containerClasses}`}>
      <Button
        variant="ghost"
        size="sm"
        className="absolute top-4 left-4 z-10 gap-2"
        asChild
      >
        <Link href="/">
          <ArrowLeft className="h-4 w-4" />
          Back to Home
        </Link>
      </Button>

      <div className={cardWrapperClasses}>
        <Card className={cardClasses}>
          <CardContent className="grid min-h-[50vh] p-0 md:grid-cols-2">
            <div className="flex h-full items-center justify-center p-6 md:p-8">
              <div className="flex flex-col gap-6">{children}</div>
            </div>
            <AuthImage />
          </CardContent>
        </Card>
        <AuthTerms />
      </div>
    </div>
  )
}

function AuthImage() {
  return (
    <div className="bg-muted relative hidden md:block">
      <Image
        src="/cover-login.png"
        alt="Your app cover"
        fill
        className="object-cover dark:brightness-[0.8]"
      />
    </div>
  )
}

function AuthTerms() {
  return (
    <div className="text-muted-foreground mt-4 text-center text-xs text-balance">
      By continuing, you agree to our{' '}
      <a
        href="/terms-of-service"
        className="hover:text-primary underline underline-offset-4"
      >
        Terms of Service
      </a>{' '}
      and{' '}
      <a
        href="/privacy-policy"
        className="hover:text-primary underline underline-offset-4"
      >
        Privacy Policy
      </a>
      .
    </div>
  )
}
