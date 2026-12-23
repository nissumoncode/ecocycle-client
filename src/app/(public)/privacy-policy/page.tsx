import { FOOTER_CONTACT } from "@/config/footer";

const sections = [
  {
    title: "1. Information We Collect",
    description:
      "EcoCycle may collect information that you provide when creating an account or using the platform. This may include your name, email address, account role, profile information, contact details, and information submitted through waste collection requests or contact forms.",
  },
  {
    title: "2. How We Use Your Information",
    description:
      "We use submitted information to create and manage accounts, provide waste collection services, coordinate collection requests, communicate with users, maintain platform functionality, and improve the overall user experience.",
  },
  {
    title: "3. Role-Based Information Access",
    description:
      "EcoCycle supports Customer, Operator, and Admin roles. Customers can access their own account and relevant requests. Operators can access operational information assigned to them. Administrators can manage platform information and user access according to their permissions.",
  },
  {
    title: "4. Information Sharing",
    description:
      "EcoCycle does not intend to sell users' personal information. Information may be made available to authorized platform users when necessary to coordinate services, operate the platform, provide support, or comply with applicable legal requirements.",
  },
  {
    title: "5. Data Protection",
    description:
      "We aim to protect user information through appropriate access controls and reasonable security practices. However, no internet-based platform can guarantee absolute security. Users should keep their account credentials confidential.",
  },
  {
    title: "6. Data Retention",
    description:
      "Information may be retained for as long as necessary to provide platform services, maintain relevant records, resolve disputes, and meet applicable legal requirements. Specific retention periods may depend on the type of information and applicable requirements.",
  },
  {
    title: "7. Your Privacy Rights",
    description:
      "Users may request access to or correction of their personal information and may contact EcoCycle for assistance with privacy-related concerns or account information.",
  },
  {
    title: "8. Changes to This Privacy Policy",
    description:
      "We may update this Privacy Policy when platform features or privacy practices change. Any updated version will be published on this page with a revised update date.",
  },
];

export default function PrivacyPolicyPage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <span className="mb-4 inline-flex rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
            Your Privacy Matters
          </span>

          <h1 className="text-3xl font-bold tracking-tight text-heading sm:text-4xl lg:text-5xl">
            Privacy Policy
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
            Learn how EcoCycle collects, uses, and handles information when you
            use our smart waste collection and recycling platform.
          </p>

          <p className="mt-4 text-xs text-muted-foreground">
            Last updated: December 19, 2026
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="mb-3 text-xl font-semibold text-heading">
            Introduction
          </h2>

          <p className="text-sm leading-7 text-muted-foreground">
            Welcome to EcoCycle. We respect your privacy and are committed to
            handling your information responsibly. This Privacy Policy explains
            what information may be collected and how it may be used when you
            access or use our platform.
          </p>
        </div>

        <div className="mt-8 space-y-6">
          {sections.map((section) => (
            <article
              key={section.title}
              className="rounded-2xl border border-border bg-card p-6 sm:p-8"
            >
              <h2 className="mb-3 text-lg font-semibold text-heading">
                {section.title}
              </h2>

              <p className="text-sm leading-7 text-muted-foreground">
                {section.description}
              </p>
            </article>
          ))}
        </div>

        <div className="mt-8 rounded-2xl border border-border bg-card p-6 sm:p-8">
          <h2 className="mb-3 text-xl font-semibold text-heading">
            9. Contact Us
          </h2>

          <p className="mb-5 text-sm leading-7 text-muted-foreground">
            If you have questions or concerns about this Privacy Policy or how
            your information is handled, please contact us.
          </p>

          <a
            href={`mailto:${FOOTER_CONTACT.email}`}
            className="font-medium text-primary transition-colors hover:underline"
          >
            {FOOTER_CONTACT.email}
          </a>
        </div>
      </section>
    </main>
  );
}
