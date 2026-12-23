import { Leaf, Recycle, Sprout } from "lucide-react";

interface AuthVisualProps {
  title: string;
  description: string;
}

export function AuthVisual({ title, description }: AuthVisualProps) {
  return (
    <section className="relative hidden min-h-screen overflow-hidden bg-emerald-800 px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
      <div className="absolute -left-32 top-20 h-80 w-80 rounded-full bg-emerald-500/20 blur-3xl" />
      <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-lime-400/20 blur-3xl" />

      <div className="relative z-10 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15">
          <Recycle className="h-7 w-7" />
        </div>
        <span className="text-2xl font-bold tracking-tight">EcoCycle</span>
      </div>

      <div className="relative z-10 mx-auto w-full max-w-lg">
        <div className="relative mx-auto mb-10 flex h-72 w-72 items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-white/20" />
          <div className="absolute inset-7 rounded-full border border-dashed border-white/30" />
          <div className="flex h-44 w-44 items-center justify-center rounded-full bg-white/10 shadow-2xl backdrop-blur-sm">
            <Recycle className="h-28 w-28 text-lime-200" strokeWidth={1.3} />
          </div>
          <div className="absolute right-5 top-8 rounded-2xl bg-white/15 p-4 backdrop-blur-md">
            <Leaf className="h-8 w-8 text-lime-200" />
          </div>
          <div className="absolute bottom-8 left-2 rounded-2xl bg-white/15 p-4 backdrop-blur-md">
            <Sprout className="h-8 w-8 text-lime-200" />
          </div>
        </div>

        <div className="text-center">
          <h1 className="text-3xl font-bold leading-tight xl:text-4xl">
            {title}
          </h1>
          <p className="mx-auto mt-5 max-w-md text-base leading-7 text-emerald-100">
            {description}
          </p>
        </div>

        <div className="mt-10 flex items-center justify-center gap-3 text-sm text-emerald-100">
          <span className="h-2 w-2 rounded-full bg-lime-300" />
          Building a cleaner and greener tomorrow
        </div>
      </div>

      <p className="relative z-10 text-center text-sm text-emerald-200">
        © {new Date().getFullYear()} EcoCycle. All rights reserved.
      </p>
    </section>
  );
}
