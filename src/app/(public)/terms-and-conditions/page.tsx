import { FOOTER_CONTACT } from "@/config/footer";

const sections = [
  {
    title: "1. Acceptance of Terms",
    description:
      "By accessing or using EcoCycle, you agree to follow these Terms and Conditions. If you do not agree with these terms, please do not use the platform.",
  },
  {
    title: "2. User Accounts",
    description:
      "Users may need to create an account to access certain platform features. You are responsible for providing accurate information, keeping your login credentials confidential, and maintaining the security of your account.",
  },
  {
    title: "3. User Responsibilities",
    description:
      "Users must provide accurate information, use the platform responsibly, respect other users, and follow the applicable waste collection instructions. Users must not submit misleading or false information.",
  },
  {
    title: "4. Waste Collection Services",
    description:
      "EcoCycle provides a platform to support waste collection and recycling activities. Collection requests and related activities are subject to platform availability, operational arrangements, and applicable service procedures.",
  },
  {
    title: "5. Role-Based Access",
    description:
      "EcoCycle provides different access permissions for Customers, Operators, and Administrators. Each user must use only the features and information permitted by their assigned role. Unauthorized access to another user's account or restricted platform information is prohibited.",
  },
  {
    title: "6. Prohibited Activities",
    description:
      "Users must not misuse the platform, attempt unauthorized access, interfere with platform operations, distribute malicious content, impersonate others, or submit fraudulent information.",
  },
  {
    title: "7. Platform Availability",
    description:
      "We aim to keep EcoCycle accessible and functional. However, temporary interruptions may occur due to maintenance, technical issues, or circumstances beyond our reasonable control.",
  },
  {
    title: "8. Limitation of Liability",
    description:
      "To the extent permitted by applicable law, EcoCycle is not responsible for indirect losses resulting from temporary service interruptions, misuse of accounts, or inaccurate information submitted by users. Nothing in these terms excludes liability that cannot legally be excluded.",
  },
  {
    title: "9. Changes to These Terms",
    description:
      "We may update these Terms and Conditions when platform features, services, or applicable requirements change. Updated terms will be published on this page with a revised update date.",
  },
];

export default function TermsAndConditionsPage() {
  return (
    <main className="min-h-screen bg-background">
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-16 text-center sm:px-6 lg:px-8">
          <span className="mb-4 inline-flex rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
            Platform Guidelines
          </span>

          <h1 className="text-3xl font-bold tracking-tight text-heading sm:text-4xl lg:text-5xl">
            Terms &amp; Conditions
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-muted-foreground sm:text-base">
            Please read these terms carefully before using EcoCycle and its
            smart waste collection and recycling services.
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
            Welcome to EcoCycle. These Terms and Conditions describe the general
            rules and responsibilities for accessing and using our smart waste
            collection and recycling platform. By using EcoCycle, you agree to
            these terms.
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
            10. Contact Us
          </h2>

          <p className="mb-5 text-sm leading-7 text-muted-foreground">
            If you have any questions about these Terms and Conditions, please
            contact the EcoCycle team.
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
