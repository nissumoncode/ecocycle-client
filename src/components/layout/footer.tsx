import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";

import Logo from "@/components/common/logo";
import {
  FOOTER_CATEGORIES,
  FOOTER_CONTACT,
  FOOTER_DESCRIPTION,
  FOOTER_QUICK_LINKS,
  FOOTER_SOCIAL_LINKS,
} from "@/config/footer";
import { ROUTES } from "@/constants/routes";

export default function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div className="space-y-5">
            <div className="flex items-center gap-2">
              <Logo />
            </div>

            <p className="max-w-xs text-sm leading-7 text-muted-foreground">
              {FOOTER_DESCRIPTION}
            </p>

            <div className="flex items-center gap-3">
              {FOOTER_SOCIAL_LINKS.map((social) => {
                const Icon = social.icon;

                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="flex size-10 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground"
                  >
                    <Icon className="size-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-5 text-base font-semibold text-heading">
              Quick Links
            </h3>

            <ul className="space-y-3">
              {FOOTER_QUICK_LINKS.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Waste Categories */}
          <div>
            <h3 className="mb-5 text-base font-semibold text-heading">
              Waste Categories
            </h3>

            <ul className="space-y-3">
              {FOOTER_CATEGORIES.map((category) => (
                <li key={category}>
                  <Link
                    href={ROUTES.CATEGORIES}
                    className="text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    {category}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-5 text-base font-semibold text-heading">
              Contact Us
            </h3>

            <ul className="space-y-4">
              <li className="flex items-start gap-3">
                <Mail className="mt-0.5 size-4 shrink-0 text-primary" />
                <a
                  href={`mailto:${FOOTER_CONTACT.email}`}
                  className="break-all text-sm text-muted-foreground hover:text-primary"
                >
                  {FOOTER_CONTACT.email}
                </a>
              </li>

              <li className="flex items-start gap-3">
                <Phone className="mt-0.5 size-4 shrink-0 text-primary" />
                <a
                  href={`tel:${FOOTER_CONTACT.phone}`}
                  className="text-sm text-muted-foreground hover:text-primary"
                >
                  {FOOTER_CONTACT.phone}
                </a>
              </li>

              <li className="flex items-start gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                <span className="text-sm text-muted-foreground">
                  {FOOTER_CONTACT.address}
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 flex flex-col gap-5 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-center text-xs text-muted-foreground sm:text-left">
            © {new Date().getFullYear()} EcoCycle. All rights reserved.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3">
            <Link
              href={ROUTES.PRIVACY_POLICY}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"
            >
              Privacy Policy
              <ArrowUpRight className="size-3" />
            </Link>

            <Link
              href={ROUTES.TERMS}
              className="inline-flex items-center gap-1 text-xs text-muted-foreground hover:text-primary"
            >
              Terms & Conditions
              <ArrowUpRight className="size-3" />
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
