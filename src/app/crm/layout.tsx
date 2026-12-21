import type { Metadata } from "next";
import { requireCrmStaff } from "@/lib/auth/session";
import { CrmShell } from "@/components/crm/CrmShell";

export const metadata: Metadata = {
  title: {
    default: "Dilrabo CRM — Sales & Bookings",
    template: "%s | Dilrabo CRM",
  },
  robots: { index: false, follow: false },
};

export default async function CrmRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const staff = await requireCrmStaff();
  return <CrmShell staff={staff}>{children}</CrmShell>;
}
