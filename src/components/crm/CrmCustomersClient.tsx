"use client";

import { useState } from "react";
import { Download, Search, Users } from "lucide-react";
import { getCrmDictionary, type CrmLocale } from "@/lib/i18n/crm-dict";
import { Button, Input } from "@/components/ui/primitives";
import type { CustomerRecord } from "@/types/database";

export function CrmCustomersClient({
  locale,
  customers,
  requestCounts,
  canExport,
}: {
  locale: CrmLocale;
  customers: CustomerRecord[];
  requestCounts: Record<string, number>;
  canExport: boolean;
}) {
  const [search, setSearch] = useState("");
  const dict = getCrmDictionary(locale);

  const filtered = customers.filter((c) => {
    if (!search.trim()) return true;
    const q = search.trim().toLowerCase();
    return [c.full_name, c.phone, c.email ?? ""].join(" ").toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101D2C]">
            {dict.customers.title}
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-[#222831]/65">
            {dict.customers.subtitle}
          </p>
        </div>

        {canExport && (
          <a href="/api/admin/requests/export" download="dilrabo-crm-customers.csv">
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4" />
              {dict.customers.exportCsv}
            </Button>
          </a>
        )}
      </div>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#222831]/40" />
        <Input
          className="pl-9 h-10 text-xs"
          placeholder={dict.customers.searchPlaceholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-[#101D2C]/10 bg-white">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#101D2C]/10 bg-[#FAF8F5] text-[#222831]/65 uppercase">
            <tr>
              <th className="px-4 py-3">{dict.customers.colClient}</th>
              <th className="px-4 py-3">{dict.customers.colPhone}</th>
              <th className="px-4 py-3">{dict.customers.colEmail}</th>
              <th className="px-4 py-3">{dict.customers.colDeals}</th>
              <th className="px-4 py-3">{dict.customers.colFirstContact}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#101D2C]/8">
            {filtered.map((c) => (
              <tr key={c.id} className="hover:bg-[#FAF8F5]">
                <td className="px-4 py-3 font-semibold text-[#101D2C] flex items-center gap-2">
                  <Users className="h-3.5 w-3.5 text-[#9c7d44]" />
                  <span>{c.full_name}</span>
                </td>
                <td className="px-4 py-3 tabular-nums text-[#222831]/80">{c.phone}</td>
                <td className="px-4 py-3 text-[#222831]/70">{c.email ?? "—"}</td>
                <td className="px-4 py-3 font-bold tabular-nums text-[#090F43]">
                  {requestCounts[c.id] ?? 0}
                </td>
                <td className="px-4 py-3 tabular-nums text-[#222831]/65">
                  {c.first_contact_at.slice(0, 10)}
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-[#222831]/55">
                  {dict.customers.empty}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
