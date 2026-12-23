import { FaFacebookF, FaInstagram, FaLinkedinIn } from "react-icons/fa";
import { ROUTES } from "@/constants/routes";

export const FOOTER_DESCRIPTION =
  "EcoCycle makes waste collection and recycling easier through a smarter, cleaner, and more sustainable community.";

export const FOOTER_QUICK_LINKS = [
  { label: "Home", href: ROUTES.HOME },
  { label: "About Us", href: ROUTES.ABOUT },
  { label: "Services", href: ROUTES.SERVICES },
  { label: "Categories", href: ROUTES.CATEGORIES },
  { label: "Contact", href: ROUTES.CONTACT },
] as const;

export const FOOTER_CATEGORIES = [
  "Organic Waste",
  "Plastic Waste",
  "Paper Waste",
  "Glass Waste",
  "Metal Waste",
  "Electronic Waste",
] as const;

export const FOOTER_CONTACT = {
  email: "contact@ecocycle.com",
  phone: "+880 1312388111",
  address: "Bangladesh",
} as const;

export const FOOTER_SOCIAL_LINKS = [
  {
    label: "Facebook",
    href: "https://www.facebook.com",
    icon: FaFacebookF,
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com",
    icon: FaInstagram,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com",
    icon: FaLinkedinIn,
  },
] as const;
