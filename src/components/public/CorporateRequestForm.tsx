"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Building2, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { submitB2BRequestAction } from "@/lib/actions/requests";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/types/database";
import { Button, Input, Textarea } from "@/components/ui/primitives";

interface CorporateRequestFormProps {
  locale: Locale;
  dict: Dictionary;
  darkSurface?: boolean;
}

export function CorporateRequestForm({
  locale,
  dict,
  darkSurface = false,
}: CorporateRequestFormProps) {
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);
  const [form, setForm] = useState({
    company_name: "",
    full_name: "",
    phone: "",
    email: "",
    tourists_count: "15",
    target_destination: "",
    desired_dates_text: "",
    comment: "",
    website_hp: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await submitB2BRequestAction({
        request_type: "b2b_corporate",
        company_name: form.company_name,
        full_name: form.full_name,
        phone: form.phone,
        email: form.email,
        tourists_count: Number(form.tourists_count) || 10,
        target_destination: form.target_destination,
        desired_dates_text: form.desired_dates_text,
        comment: form.comment,
        locale,
        source_url: pathname,
        website_hp: form.website_hp,
      });

      if (!res.ok) {
        toast.error(res.error ?? dict.forms.errorGeneric);
        return;
      }

      setReferenceCode(res.referenceCode ?? "OK");
      toast.success(dict.forms.successTitle);
    } finally {
      setLoading(false);
    }
  }

  if (referenceCode) {
    return (
      <div className="rounded-2xl bg-white p-8 text-center shadow-lg border border-[#C6A66B]/30 space-y-4">
        <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-600" />
        <h4 className="font-display text-2xl font-semibold text-[#101D2C]">
          {dict.forms.successTitle}
        </h4>
        <p className="text-sm text-[#222831]/75">{dict.forms.successBody}</p>
        <div className="inline-block rounded-lg bg-[#F8F7F3] px-4 py-2 text-xs font-bold text-[#101D2C] border border-[#101D2C]/15">
          {dict.forms.referenceLabel}: {referenceCode}
        </div>
        <div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setReferenceCode(null);
              setForm({
                company_name: "",
                full_name: "",
                phone: "",
                email: "",
                tourists_count: "15",
                target_destination: "",
                desired_dates_text: "",
                comment: "",
                website_hp: "",
              });
            }}
          >
            + {dict.forms.submitB2B}
          </Button>
        </div>
      </div>
    );
  }

  const labelClass = darkSurface
    ? "mb-1.5 block text-xs font-medium text-[#F8F7F3]/85"
    : "mb-1.5 block text-xs font-medium text-[#101D2C]";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <input
        type="text"
        name="website_hp"
        value={form.website_hp}
        onChange={(e) => setForm({ ...form, website_hp: e.target.value })}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>{dict.forms.companyName} *</label>
          <Input
            required
            value={form.company_name}
            onChange={(e) => setForm({ ...form, company_name: e.target.value })}
          />
        </div>
        <div>
          <label className={labelClass}>{dict.forms.contactPerson} *</label>
          <Input
            required
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>{dict.forms.phone} *</label>
          <Input
            required
            placeholder="+998 90 123 45 67"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
        </div>
        <div>
          <label className={labelClass}>Email *</label>
          <Input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label className={labelClass}>{dict.forms.participantsCount} *</label>
          <Input
            type="number"
            min={1}
            max={500}
            required
            value={form.tourists_count}
            onChange={(e) => setForm({ ...form, tourists_count: e.target.value })}
          />
        </div>
        <div>
          <label className={labelClass}>{dict.forms.targetDestination}</label>
          <Input
            value={form.target_destination}
            onChange={(e) => setForm({ ...form, target_destination: e.target.value })}
          />
        </div>
        <div>
          <label className={labelClass}>{dict.forms.desiredDates}</label>
          <Input
            value={form.desired_dates_text}
            onChange={(e) => setForm({ ...form, desired_dates_text: e.target.value })}
          />
        </div>
      </div>

      <div>
        <label className={labelClass}>{dict.forms.additionalInfo}</label>
        <Textarea
          rows={3}
          value={form.comment}
          onChange={(e) => setForm({ ...form, comment: e.target.value })}
        />
      </div>

      <Button type="submit" variant="gold" size="lg" className="w-full" disabled={loading}>
        <Building2 className="h-4 w-4" />
        {loading ? dict.forms.submitting : dict.forms.submitB2B}
      </Button>
    </form>
  );
}
