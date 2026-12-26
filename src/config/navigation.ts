import { ROUTES } from "@/constants/routes";

export const PUBLIC_NAV_LINKS = [
  {
    label: "Home",
    href: ROUTES.HOME,
  },
  {
    label: "About Us",
    href: ROUTES.ABOUT,
  },
  {
    label: "Services",
    href: ROUTES.SERVICES,
  },
  {
    label: "Categories",
    href: ROUTES.CATEGORIES,
  },
  {
    label: "AI Assistant",
    href: ROUTES.AI,
  },
] as const;
