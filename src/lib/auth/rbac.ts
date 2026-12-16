import type { AppRole } from "@/types/database";

export interface StaffSession {
  userId: string;
  email: string;
  fullName: string;
  role: AppRole;
  isDemoMode: boolean;
}

export const DEMO_ADMIN_COOKIE = "sh_demo_staff_role";

export function canAccessSection(
  role: AppRole,
  section:
    | "dashboard"
    | "tours"
    | "destinations"
    | "categories"
    | "requests"
    | "customers"
    | "reviews"
    | "content"
    | "users"
): boolean {
  if (role === "admin") return true;
  if (role === "manager") {
    return ["dashboard", "requests", "customers"].includes(section);
  }
  if (role === "content_manager") {
    return ["dashboard", "tours", "destinations", "categories", "reviews", "content"].includes(
      section
    );
  }
  return false;
}
