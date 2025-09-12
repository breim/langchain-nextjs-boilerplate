import { Button } from '@/components/ui/button'
import { Mail, ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export default function VerifyRequestPage() {
  return (
    <>
      <div className="flex flex-col items-center text-center">
        <div className="bg-primary/10 mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full">
          <Mail className="text-primary h-6 w-6" />
        </div>
        <h1 className="text-2xl font-bold">Check your email</h1>
        <p className="text-muted-foreground text-balance">
          We&apos;ve sent you a sign-in link. Click the link in your email to
          sign in.
        </p>
      </div>

      <div className="bg-muted text-primary rounded-lg p-4 text-sm">
        <p className="mb-2">
          <strong>Didn&apos;t receive the email?</strong>
        </p>
        <ul className="space-y-1 text-xs">
          <li>• Check your spam folder</li>
          <li>• The email may take a few minutes to arrive</li>
          <li>• Make sure you entered your email correctly</li>
        </ul>
      </div>

      <Button variant="outline" className="w-full" asChild>
        <Link href="/auth/sign-in">
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to sign in
        </Link>
      </Button>
    </>
  )
}
