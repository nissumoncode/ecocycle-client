export const ROUTES = {
  HOME: "/",
  ABOUT: "/about",
  SERVICES: "/services",
  CATEGORIES: "/waste-categories",
  AI: "/ai",
  CONTACT: "/contact",
  PRIVACY_POLICY: "/privacy-policy",
  TERMS: "/terms-and-conditions",
  LOGIN: "/login",
  REGISTER: "/register",
  PROFILE: "/profile",
  CUSTOMER_DASHBOARD: "/dashboard",
  CUSTOMER_PROFILE: "/dashboard/profile",
  OPERATOR_DASHBOARD: "/operator/dashboard",
  ADMIN_DASHBOARD: "/admin/dashboard",
} as const;

export function getDashboardRoute(role?: string): string {
  switch (role?.toLowerCase()) {
    case "admin":
      return ROUTES.ADMIN_DASHBOARD;

    case "operator":
      return ROUTES.OPERATOR_DASHBOARD;

    case "customer":
    default:
      return ROUTES.CUSTOMER_DASHBOARD;
  }
}

export function getProfileRoute(role?: string): string {
  switch (role?.toLowerCase()) {
    case "customer":
      return ROUTES.CUSTOMER_PROFILE;

    case "admin":
      return "/admin/profile";

    case "operator":
      return "/operator/profile";

    default:
      return ROUTES.PROFILE;
  }
}
