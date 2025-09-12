'use client'

import { useSession, signOut } from 'next-auth/react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import { User, LogOut, LogIn } from 'lucide-react'

export function AuthStatus() {
  const { data: session, status } = useSession()

  if (status === 'loading') {
    return (
      <div className="text-muted-foreground flex items-center gap-2 text-sm">
        <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
        Loading...
      </div>
    )
  }

  if (session?.user) {
    return (
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2 text-sm">
          <div className="bg-primary/10 flex h-8 w-8 items-center justify-center rounded-full">
            {session.user.image ? (
              <img
                src={session.user.image}
                alt={session.user.name || session.user.email || 'User'}
                className="h-8 w-8 rounded-full"
              />
            ) : (
              <User className="h-4 w-4" />
            )}
          </div>
          <div className="flex flex-col">
            {session.user.name && (
              <span className="text-sm font-medium">{session.user.name}</span>
            )}
            <span className="text-muted-foreground text-xs">
              {session.user.email}
            </span>
          </div>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => signOut({ callbackUrl: '/' })}
          className="gap-2"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
      </div>
    )
  }

  return (
    <Button asChild className="gap-2">
      <Link href="/auth/sign-in">
        <LogIn className="h-4 w-4" />
        Sign in
      </Link>
    </Button>
  )
}
