import type { AppRole, BranchCode, CrmRole } from "@/types/database";

export interface StaffSession {
  userId: string;
  email: string;
  fullName: string;
  role: AppRole;
  crmEnabled: boolean;
  crmRole: CrmRole;
  branchCode: BranchCode;
  canExportCrm: boolean;
  isDemoMode: boolean;
}

export const DEMO_ADMIN_COOKIE = "sh_demo_staff_role";

export const BRANCH_LABELS: Record<BranchCode, string> = {
  all: "Все филиалы",
  fergana: "Фергана (Главный)",
  tashkent: "Ташкент",
  andijan: "Андижан",
  namangan: "Наманган",
  kokand: "Коканд",
  jizzakh: "Джизак",
};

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

export function canAccessCrm(staff: StaffSession | null | undefined): boolean {
  if (!staff) return false;
  if (staff.role === "admin") return true;
  return staff.crmEnabled && staff.crmRole !== "none" && staff.role === "manager";
}

export function canExportCrmData(staff: StaffSession | null | undefined): boolean {
  if (!staff) return false;
  if (staff.role === "admin" || staff.crmRole === "director") return true;
  return staff.crmEnabled && staff.canExportCrm;
}
