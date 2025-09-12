import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export default function TermsOfServicePage() {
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
            <CardTitle className="text-2xl font-bold">
              Terms of Service
            </CardTitle>
            <p className="text-muted-foreground text-sm">
              Last updated: {new Date().toLocaleDateString()}
            </p>
          </CardHeader>
          <CardContent className="prose prose-sm max-w-none space-y-6">
            <section>
              <h2 className="mb-3 text-lg font-semibold">Agreement to Terms</h2>
              <p className="text-muted-foreground leading-relaxed">
                By accessing and using our AI Integration Platform (the
                &quot;Service&quot;), you agree to be bound by these Terms of
                Service (&quot;Terms&quot;). If you disagree with any part of
                these terms, then you may not access the Service.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-lg font-semibold">Use License</h2>
              <p className="text-muted-foreground mb-3 leading-relaxed">
                Permission is granted to temporarily use the Service for
                personal and commercial use. This license shall automatically
                terminate if you violate any of these restrictions:
              </p>
              <ul className="text-muted-foreground list-disc space-y-2 pl-6">
                <li>You may not modify or copy the Service</li>
                <li>
                  You may not use the Service for any commercial purpose without
                  explicit permission
                </li>
                <li>
                  You may not attempt to reverse engineer any software contained
                  on the Service
                </li>
                <li>
                  You may not remove any copyright or other proprietary
                  notations
                </li>
              </ul>
            </section>

            <section>
              <h2 className="mb-3 text-lg font-semibold">User Accounts</h2>
              <p className="text-muted-foreground leading-relaxed">
                When you create an account with us, you must provide information
                that is accurate, complete, and current at all times. You are
                responsible for safeguarding the password and for maintaining
                the security of your account.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-lg font-semibold">Acceptable Use</h2>
              <p className="text-muted-foreground mb-3 leading-relaxed">
                You agree not to use the Service:
              </p>
              <ul className="text-muted-foreground list-disc space-y-2 pl-6">
                <li>
                  For any unlawful purpose or to solicit unlawful activity
                </li>
                <li>
                  To violate any international, federal, provincial, or state
                  regulations, rules, laws, or local ordinances
                </li>
                <li>
                  To infringe upon or violate our intellectual property rights
                  or the intellectual property rights of others
                </li>
                <li>
                  To harass, abuse, insult, harm, defame, slander, disparage,
                  intimidate, or discriminate
                </li>
                <li>To submit false or misleading information</li>
              </ul>
            </section>

            <section>
              <h2 className="mb-3 text-lg font-semibold">Content</h2>
              <p className="text-muted-foreground leading-relaxed">
                Our Service allows you to post, link, store, share and otherwise
                make available certain information, text, graphics, or other
                material. You are responsible for the content that you post to
                the Service, including its legality, reliability, and
                appropriateness.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-lg font-semibold">
                Intellectual Property Rights
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                The Service and its original content, features and functionality
                are and will remain the exclusive property of our company and
                its licensors. The Service is protected by copyright, trademark,
                and other laws.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-lg font-semibold">Termination</h2>
              <p className="text-muted-foreground leading-relaxed">
                We may terminate or suspend your account immediately, without
                prior notice or liability, for any reason whatsoever, including
                without limitation if you breach the Terms. Upon termination,
                your right to use the Service will cease immediately.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-lg font-semibold">
                Limitation of Liability
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                In no event shall our company, nor its directors, employees,
                partners, agents, suppliers, or affiliates, be liable for any
                indirect, incidental, special, consequential, or punitive
                damages, including without limitation, loss of profits, data,
                use, goodwill, or other intangible losses, resulting from your
                use of the Service.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-lg font-semibold">Governing Law</h2>
              <p className="text-muted-foreground leading-relaxed">
                These Terms shall be interpreted and governed by the laws of the
                jurisdiction in which our company is based, without regard to
                its conflict of law provisions.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-lg font-semibold">Changes to Terms</h2>
              <p className="text-muted-foreground leading-relaxed">
                We reserve the right, at our sole discretion, to modify or
                replace these Terms at any time. If a revision is material, we
                will try to provide at least 30 days notice prior to any new
                terms taking effect.
              </p>
            </section>

            <section>
              <h2 className="mb-3 text-lg font-semibold">
                Contact Information
              </h2>
              <p className="text-muted-foreground leading-relaxed">
                If you have any questions about these Terms of Service, please
                contact us at{' '}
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
