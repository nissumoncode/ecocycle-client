import Link from "next/link";
import { Recycle } from "lucide-react";
import { ROUTES } from "@/constants/routes";

interface LogoProps {
  className?: string;
  iconClassName?: string;
}

export default function Logo({
  className = "",
  iconClassName = "",
}: LogoProps) {
  return (
    <Link
      href={ROUTES.HOME}
      aria-label="EcoCycle Home"
      className={`inline-flex shrink-0 items-center gap-2 ${className}`}
    >
      <span className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground">
        <Recycle className={`size-6 ${iconClassName}`} />
      </span>

      <span className="text-xl font-bold tracking-tight text-heading">
        Eco<span className="text-primary">Cycle</span>
      </span>
    </Link>
  );
}