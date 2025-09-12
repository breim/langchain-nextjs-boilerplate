'use client'

import { useState, useEffect } from 'react'
import { GoogleAnalytics } from '@next/third-parties/google'
import { Button } from '@/components/ui/button'

export interface ConsentState {
  analytics: boolean
  marketing: boolean
  functional: boolean
}

const gaId = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID
const CONSENT_KEY = 'your_app_consent'

export default function ConsentBanner() {
  const [consent, setConsent] = useState<ConsentState | null>(null)
  const [showBanner, setShowBanner] = useState(false)

  useEffect(() => {
    const savedConsent = localStorage.getItem(CONSENT_KEY)
    if (savedConsent) {
      try {
        const parsedConsent = JSON.parse(savedConsent)
        setConsent(parsedConsent)
      } catch {
        setShowBanner(true)
      }
    } else {
      setShowBanner(true)
    }
  }, [])

  const updateConsent = (newConsent: ConsentState) => {
    setConsent(newConsent)
    localStorage.setItem(CONSENT_KEY, JSON.stringify(newConsent))
    setShowBanner(false)
  }

  const acceptAll = () => {
    const allConsent: ConsentState = {
      analytics: true,
      marketing: true,
      functional: true
    }
    updateConsent(allConsent)
  }

  const rejectAll = () => {
    const noConsent: ConsentState = {
      analytics: false,
      marketing: false,
      functional: true
    }
    updateConsent(noConsent)
  }

  return (
    <>
      {showBanner && (
        <>
          <div className="fixed inset-0 z-40 bg-black/50 transition-opacity duration-300" />
          <div className="fixed right-0 bottom-0 left-0 z-50 border-t bg-white p-6 shadow-lg">
            <div className="mx-auto max-w-4xl">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="flex-1">
                  <h3 className="mb-2 text-lg font-semibold">We use cookies</h3>
                  <p className="text-muted-foreground">
                    We use cookies to improve your experience and for analytics.
                    By continuing to use our site, you accept our use of
                    cookies.
                  </p>
                </div>
                <div className="flex gap-3 md:flex-shrink-0">
                  <Button onClick={rejectAll} variant="outline" size="lg">
                    Reject All
                  </Button>
                  <Button onClick={acceptAll} size="lg">
                    Accept All
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {consent?.analytics && gaId && <GoogleAnalytics gaId={gaId} />}
    </>
  )
}
