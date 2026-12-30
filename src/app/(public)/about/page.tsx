import Link from "next/link";
import { ArrowRight, Leaf, Recycle, ShieldCheck, Truck, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/constants/routes";

export const metadata = {
  title: "About Us",
  description: "Learn about EcoCycle's mission for smart waste collection and recycling.",
};

const values = [
  {
    icon: Leaf,
    title: "Environmental Stewardship",
    description:
      "Every pickup prioritizes recovery and recycling over landfill disposal, with verifiable recyclable vs non-recyclable records.",
  },
  {
    icon: ShieldCheck,
    title: "Radical Transparency",
    description:
      "Saved category unit prices in USD, verified operator weights, and immutable status timelines protect customers and operators alike.",
  },
  {
    icon: Users,
    title: "Connected Operations",
    description:
      "Customers, operators, and administrators collaborate inside one role-based platform with live in-app notifications.",
  },
  {
    icon: Truck,
    title: "Reliable Scheduling",
    description:
      "Active service areas and structured pickup slots ensure timely, predictable collections across neighborhoods and businesses.",
  },
];

export default function AboutPage() {
  return (
    <div className="mx-auto w-full max-w-7xl space-y-16 px-4 py-14 sm:px-6 lg:px-8">
      <section className="mx-auto max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
          About EcoCycle
        </p>
        <h1 className="mt-3 text-4xl font-extrabold tracking-tight text-heading sm:text-5xl">
          Making Responsible Recycling Effortless
        </h1>
        <p className="mt-5 text-base leading-7 text-muted-foreground sm:text-lg">
          EcoCycle is a Smart Waste Collection &amp; Recycling Platform built to
          help households and businesses dispose of waste responsibly while giving
          waste management teams complete visibility from request to recycling.
        </p>
      </section>

      <section className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {values.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.title}
              className="rounded-2xl border border-border bg-card p-6 shadow-xs"
            >
              <span className="flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="size-6" />
              </span>
              <h2 className="mt-4 text-base font-bold text-heading">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                {item.description}
              </p>
            </div>
          );
        })}
      </section>

      <section className="grid items-center gap-8 rounded-3xl border border-border bg-card p-8 shadow-sm lg:grid-cols-2 lg:p-12">
        <div className="space-y-4">
          <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Recycle className="size-6" />
          </span>
          <h2 className="text-2xl font-bold text-heading sm:text-3xl">
            Building a Cleaner, Greener Future
          </h2>
          <p className="text-sm leading-7 text-muted-foreground">
            EcoCycle makes responsible waste management simpler by connecting
            communities with reliable waste collection and recycling services.
            Our goal is to reduce waste, recover valuable materials, and encourage
            everyday habits that help protect the environment.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button asChild className="rounded-xl">
              <Link href={ROUTES.CATEGORIES}>
                Browse Categories
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="rounded-xl">
              <Link href={ROUTES.CONTACT}>Get in Touch</Link>
            </Button>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              label: "Responsible Disposal",
              text: "Encouraging proper waste separation and responsible disposal.",
            },
            {
              label: "Easy Recycling",
              text: "Helping recover valuable materials through recycling.",
            },
            {
              label: "Greener Communities",
              text: "Supporting cleaner neighborhoods and a healthier environment.",
            },
          ].map((role) => (
            <div
              key={role.label}
              className="rounded-2xl border border-border bg-muted/40 p-5"
            >
              <p className="text-sm font-bold text-heading">{role.label}</p>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {role.text}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
