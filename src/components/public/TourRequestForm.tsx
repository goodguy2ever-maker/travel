"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { submitB2CRequestAction } from "@/lib/actions/requests";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/types/database";
import { Button, Input, Select, Textarea } from "@/components/ui/primitives";

interface TourRequestFormProps {
  tourId?: string | null;
  tourTitle?: string;
  locale: Locale;
  dict: Dictionary;
}

export function TourRequestForm({ tourId = null, tourTitle, locale, dict }: TourRequestFormProps) {
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    email: "",
    tourists_count: "2",
    preferred_date: "",
    preferred_contact: "phone",
    comment: "",
  });

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await submitB2CRequestAction({
        request_type: tourId ? "b2c_tour" : "b2c_custom",
        tour_id: tourId,
        full_name: form.full_name,
        phone: form.phone,
        email: form.email,
        tourists_count: Number(form.tourists_count) || 2,
        preferred_date: form.preferred_date,
        preferred_contact: form.preferred_contact,
        comment: form.comment,
        locale,
        source_url: pathname,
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
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-6 text-center space-y-3">
        <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600" />
        <h4 className="font-display text-xl font-semibold text-[#101D2C]">
          {dict.forms.successTitle}
        </h4>
        <p className="text-sm text-[#222831]/75">{dict.forms.successBody}</p>
        <div className="inline-block rounded-lg bg-white px-4 py-2 text-xs font-bold text-[#101D2C] border border-emerald-200">
          {dict.forms.referenceLabel}: {referenceCode}
        </div>
        <div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setReferenceCode(null);
              setForm({
                full_name: "",
                phone: "",
                email: "",
                tourists_count: "2",
                preferred_date: "",
                preferred_contact: "phone",
                comment: "",
              });
            }}
          >
            + {dict.forms.submit}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {tourTitle && (
        <div className="rounded-lg bg-[#F8F7F3] px-3.5 py-2.5 text-xs font-medium text-[#101D2C] border border-[#101D2C]/10">
          {tourTitle}
        </div>
      )}

      <div>
        <label className="mb-1 block text-xs font-medium text-[#101D2C]">
          {dict.forms.fullName} *
        </label>
        <Input
          required
          value={form.full_name}
          onChange={(e) => setForm({ ...form, full_name: e.target.value })}
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-[#101D2C]">
          {dict.forms.phone} *
        </label>
        <Input
          required
          placeholder="+998 90 123 45 67"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#101D2C]">
            {dict.forms.touristsCount} *
          </label>
          <Input
            type="number"
            min={1}
            max={100}
            required
            value={form.tourists_count}
            onChange={(e) => setForm({ ...form, tourists_count: e.target.value })}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#101D2C]">
            {dict.forms.preferredDate} *
          </label>
          <Input
            type="date"
            required={Boolean(tourId)}
            value={form.preferred_date}
            onChange={(e) => setForm({ ...form, preferred_date: e.target.value })}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-medium text-[#101D2C]">
            {dict.forms.email}
          </label>
          <Input
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-[#101D2C]">
            {dict.forms.preferredContact}
          </label>
          <Select
            value={form.preferred_contact}
            onChange={(e) => setForm({ ...form, preferred_contact: e.target.value })}
          >
            <option value="phone">{dict.forms.contactPhone}</option>
            <option value="telegram">{dict.forms.contactTelegram}</option>
            <option value="whatsapp">{dict.forms.contactWhatsapp}</option>
            <option value="email">{dict.forms.contactEmail}</option>
          </Select>
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-medium text-[#101D2C]">
          {dict.forms.comment}
        </label>
        <Textarea
          rows={3}
          value={form.comment}
          onChange={(e) => setForm({ ...form, comment: e.target.value })}
        />
      </div>

      <Button type="submit" variant="gold" className="w-full" size="lg" disabled={loading}>
        {loading ? dict.forms.submitting : dict.forms.submit}
      </Button>

      <p className="flex items-start gap-2 text-[11px] leading-relaxed text-[#222831]/65">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A66B]" />
        <span>{dict.tour.requestCardSub}</span>
      </p>
    </form>
  );
}
