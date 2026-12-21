import { NextResponse } from "next/server";
import { canExportCrmData, getCurrentStaff } from "@/lib/auth/session";
import { getAdminRequests } from "@/lib/data/admin-queries";
import { escapeCsvCell } from "@/lib/utils";

export async function GET() {
  const staff = await getCurrentStaff();
  if (!staff || !canExportCrmData(staff)) {
    return NextResponse.json(
      { error: "Forbidden: CRM CSV export is restricted to authorized directors." },
      { status: 403 }
    );
  }

  const { requests } = await getAdminRequests();

  const headers = [
    "Reference",
    "Type",
    "Status",
    "Full Name",
    "Phone",
    "Email",
    "Company",
    "Tour",
    "Destination",
    "Tourists",
    "Preferred Date",
    "Desired Dates",
    "Assigned Manager",
    "Created At",
  ];

  const rows = requests.map((r) =>
    [
      r.reference_code,
      r.request_type,
      r.status,
      r.full_name,
      r.phone,
      r.email ?? "",
      r.company_name ?? "",
      r.tour_title ?? "",
      r.target_destination ?? "",
      r.tourists_count,
      r.preferred_date ?? "",
      r.desired_dates_text ?? "",
      r.assigned_to_name ?? "",
      r.created_at,
    ]
      .map(escapeCsvCell)
      .join(",")
  );

  // UTF-8 BOM for proper Cyrillic display in Excel
  const csv = "\uFEFF" + [headers.join(","), ...rows].join("\r\n");

  return new NextResponse(csv, {
    status: 200,
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="requests-export-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
