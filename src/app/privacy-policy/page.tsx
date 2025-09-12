import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-background min-h-screen">
      <div className="container mx-auto max-w-4xl px-4 py-8">
        <div className="mb-6">
          <Link
            href="/auth/sign-in"
            className="text-muted-foreground hover:text-foreground inline-flex items-center text-sm transition-colors"
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Sign In
          </Link>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl font-bold">Privacy Policy</CardTitle>
            <p className="text-muted-foreground text-sm">
              Last updated: {new Date().toLocaleDateString()}
            </p>
          </CardHeader>
          <CardContent className="prose prose-sm max-w-none space-y-6">
            <section>
              <h2 className="mb-3 text-lg font-semibold">Introduction</h2>
              <p className="text-muted-foreground leading-relaxed">
                This Privacy Policy explains how we collect, use, and protect
                your information when you use our AI Integration Platform (the
                &quot;Service&quot;). By using the Service, you agree to the
                terms described in this policy.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-lg font-semibold">
                Information We Collect
              </h2>
              <ul className="text-muted-foreground list-disc space-y-2 pl-6">
                <li>Account information (name, email, company, etc.)</li>
                <li>Usage data and activity logs</li>
                <li>
                  Content and data you upload or generate within the platform
                </li>
                <li>Technical information (browser, device, IP address)</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-3 text-lg font-semibold">
                How We Use Information
              </h2>
              <ul className="text-muted-foreground list-disc space-y-2 pl-6">
                <li>To provide and improve the Service</li>
                <li>To personalize your experience</li>
                <li>
                  To communicate with you about updates, security, and support
                </li>
                <li>To comply with legal obligations</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-3 text-lg font-semibold">Data Security</h2>
              <p className="text-muted-foreground leading-relaxed">
                We use industry-standard security measures to protect your data
                from unauthorized access, disclosure, or destruction. However,
                no method of transmission over the Internet or electronic
                storage is 100% secure.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-lg font-semibold">
                Third-Party Services
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                Our platform may integrate with third-party services (such as AI
                providers and external tools). We are not responsible for the
                privacy practices of these third parties. Please review their
                policies before using their services.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-lg font-semibold">Your Rights</h2>
              <p className="text-muted-foreground leading-relaxed">
                You have the right to access, update, or delete your personal
                information. To exercise these rights, please contact us at the
                email below.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-lg font-semibold">
                Changes to This Policy
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                We may update this Privacy Policy from time to time. We will
                notify you of any significant changes by posting the new policy
                on this page.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-lg font-semibold">Contact</h2>
              <p className="text-muted-foreground leading-relaxed">
                If you have any questions or concerns about this Privacy Policy,
                please contact us at{' '}
                <a
                  href="mailto:hello@yourapp.com"
                  className="text-primary hover:underline"
                >
                  hello@yourapp.com
                </a>
                .
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
