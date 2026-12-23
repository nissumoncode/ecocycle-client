"use client";

import { useState, type FormEvent } from "react";
import {
  Mail,
  MapPin,
  Phone,
  Send,
  MessageSquare,
  LoaderCircle,
} from "lucide-react";
import { toast } from "sonner";

import { FOOTER_CONTACT } from "@/config/footer";
import { publicApiClient } from "@/services/api/api-client";
import { getApiErrorMessage } from "@/services/api/api-error";

type ApiResponse = {
  success?: boolean;
  message?: string;
};

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (isSubmitting) return;

    const form = event.currentTarget;
    const formData = new FormData(form);

    const payload = {
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      subject: String(formData.get("subject") || "").trim(),
      message: String(formData.get("message") || "").trim(),
    };

    setIsSubmitting(true);

    const toastId = toast.loading("Sending your message...");

    try {
      const { data: result } = await publicApiClient.post<ApiResponse>(
        "/contact",
        payload
      );

      if (!result?.success) {
        throw new Error(
          result?.message || "Failed to send your message. Please try again."
        );
      }

      form.reset();

      toast.success(
        result.message || "Your message has been submitted successfully.",
        { id: toastId }
      );
    } catch (error) {
      toast.error(
        getApiErrorMessage(
          error,
          "Something went wrong. Please try again."
        ),
        { id: toastId }
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero */}
      <section className="border-b border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 py-20 text-center sm:px-6 lg:px-8">
          <span className="mb-4 inline-block rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
            Get in Touch
          </span>

          <h1 className="text-3xl font-bold tracking-tight text-heading sm:text-4xl lg:text-5xl">
            Contact Us
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-muted-foreground">
            Have questions about EcoCycle? We are here to help.
            Reach out to us and let us know how we can assist you
            in making waste management smarter and easier.
          </p>
        </div>
      </section>

      {/* Contact Content */}
      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-4 py-16 sm:px-6 lg:grid-cols-5 lg:px-8">
        {/* Contact Information */}
        <div className="lg:col-span-2">
          <h2 className="text-2xl font-bold text-heading">
            Get in Touch
          </h2>

          <p className="mt-3 leading-7 text-muted-foreground">
            Contact our team for questions, feedback, or information
            about the EcoCycle platform.
          </p>

          <div className="mt-8 space-y-5">
            <div className="flex items-start gap-4 rounded-xl border border-border bg-card p-5">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Mail className="size-5" />
              </div>

              <div className="min-w-0">
                <h3 className="font-semibold text-heading">
                  Email Address
                </h3>
                <a
                  href={`mailto:${FOOTER_CONTACT.email}`}
                  className="mt-1 break-all text-sm text-muted-foreground hover:text-primary"
                >
                  {FOOTER_CONTACT.email}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4 rounded-xl border border-border bg-card p-5">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Phone className="size-5" />
              </div>

              <div className="min-w-0">
                <h3 className="font-semibold text-heading">
                  Phone Number
                </h3>
                <a
                  href={`tel:${FOOTER_CONTACT.phone}`}
                  className="mt-1 text-sm text-muted-foreground hover:text-primary"
                >
                  {FOOTER_CONTACT.phone}
                </a>
              </div>
            </div>

            <div className="flex items-start gap-4 rounded-xl border border-border bg-card p-5">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <MapPin className="size-5" />
              </div>

              <div>
                <h3 className="font-semibold text-heading">
                  Our Location
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  {FOOTER_CONTACT.address}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-3">
          <div className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
            <div className="mb-7 flex items-center gap-3">
              <div className="flex size-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <MessageSquare className="size-5" />
              </div>

              <div>
                <h2 className="text-xl font-bold text-heading">
                  Send Us a Message
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Fill out the form below.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="name"
                  className="mb-2 block text-sm font-medium text-heading"
                >
                  Full Name
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Enter your full name"
                  minLength={2}
                  maxLength={100}
                  required
                  className="h-12 w-full rounded-lg border border-border bg-background px-4 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-heading"
                >
                  Email Address
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter your email address"
                  maxLength={254}
                  required
                  className="h-12 w-full rounded-lg border border-border bg-background px-4 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label
                  htmlFor="subject"
                  className="mb-2 block text-sm font-medium text-heading"
                >
                  Subject
                </label>
                <input
                  id="subject"
                  name="subject"
                  type="text"
                  placeholder="Enter message subject"
                  minLength={3}
                  maxLength={150}
                  required
                  className="h-12 w-full rounded-lg border border-border bg-background px-4 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="mb-2 block text-sm font-medium text-heading"
                >
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows={5}
                  minLength={10}
                  maxLength={2000}
                  placeholder="Write your message here..."
                  required
                  className="w-full resize-y rounded-lg border border-border bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {isSubmitting ? (
                  <>
                    Sending...
                    <LoaderCircle className="size-4 animate-spin" />
                  </>
                ) : (
                  <>
                    Send Message
                    <Send className="size-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}
