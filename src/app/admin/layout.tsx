import type { Metadata } from "next";
import { getCurrentStaff } from "@/lib/auth/session";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: {
    default: "Admin Dashboard | Dilrabo Travel",
    template: "%s | Dilrabo CMS",
  },
  robots: { index: false, follow: false },
};

export default async function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const staff = await getCurrentStaff();

  if (!staff) {
    return <>{children}</>;
  }

  return <AdminShell staff={staff}>{children}</AdminShell>;
}
