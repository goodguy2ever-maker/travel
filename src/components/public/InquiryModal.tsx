"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { CheckCircle2, X } from "lucide-react";
import { toast } from "sonner";
import { submitB2CRequestAction } from "@/lib/actions/requests";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { Locale } from "@/types/database";
import { Button, Input, Select, Textarea } from "@/components/ui/primitives";

interface InquiryModalProps {
  open: boolean;
  onClose: () => void;
  locale: Locale;
  dict: Dictionary;
}

export function InquiryModal({ open, onClose, locale, dict }: InquiryModalProps) {
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);
  const [referenceCode, setReferenceCode] = useState<string | null>(null);
  const [form, setForm] = useState({
    full_name: "",
    phone: "",
    email: "",
    target_destination: "",
    tourists_count: "2",
    preferred_date: "",
    preferred_contact: "telegram",
    comment: "",
    website_hp: "",
  });

  if (!open) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await submitB2CRequestAction({
        request_type: "b2c_custom",
        tour_id: null,
        full_name: form.full_name,
        phone: form.phone,
        email: form.email,
        target_destination: form.target_destination,
        tourists_count: Number(form.tourists_count) || 2,
        preferred_date: form.preferred_date,
        preferred_contact: form.preferred_contact,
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

  function resetAndClose() {
    setReferenceCode(null);
    setForm({
      full_name: "",
      phone: "",
      email: "",
      target_destination: "",
      tourists_count: "2",
      preferred_date: "",
      preferred_contact: "telegram",
      comment: "",
      website_hp: "",
    });
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#101D2C]/65 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
    >
      <div className="relative w-full max-w-lg rounded-2xl bg-[#F8F7F3] p-6 sm:p-8 shadow-2xl border border-[#101D2C]/10 max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={resetAndClose}
          className="absolute right-4 top-4 rounded-lg p-2 text-[#222831]/60 hover:bg-[#E9EAEC]"
          aria-label="Close"
        >
          <X className="h-5 w-5" />
        </button>

        {referenceCode ? (
          <div className="py-6 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h3 className="font-display text-2xl font-semibold text-[#101D2C]">
              {dict.forms.successTitle}
            </h3>
            <p className="text-sm text-[#222831]/75">{dict.forms.successBody}</p>
            <div className="inline-block rounded-xl bg-white px-4 py-2 text-sm font-semibold text-[#101D2C] border border-[#C6A66B]/40">
              {dict.forms.referenceLabel}: {referenceCode}
            </div>
            <div className="pt-2">
              <Button variant="primary" onClick={resetAndClose}>
                OK
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-5 pr-8">
              <h3 className="font-display text-2xl font-semibold text-[#101D2C]">
                {dict.forms.customModalTitle}
              </h3>
              <p className="mt-1 text-sm text-[#222831]/70">{dict.forms.customModalSub}</p>
            </div>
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
                  <label className="mb-1.5 block text-xs font-medium text-[#101D2C]">
                    {dict.forms.fullName} *
                  </label>
                  <Input
                    required
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#101D2C]">
                    {dict.forms.phone} *
                  </label>
                  <Input
                    required
                    placeholder="+998 90 123 45 67"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#101D2C]">
                    {dict.forms.targetDestination}
                  </label>
                  <Input
                    value={form.target_destination}
                    onChange={(e) => setForm({ ...form, target_destination: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#101D2C]">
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
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#101D2C]">
                    {dict.forms.preferredDate}
                  </label>
                  <Input
                    type="date"
                    value={form.preferred_date}
                    onChange={(e) => setForm({ ...form, preferred_date: e.target.value })}
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-medium text-[#101D2C]">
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
                <label className="mb-1.5 block text-xs font-medium text-[#101D2C]">
                  {dict.forms.comment}
                </label>
                <Textarea
                  rows={3}
                  value={form.comment}
                  onChange={(e) => setForm({ ...form, comment: e.target.value })}
                />
              </div>

              <Button type="submit" variant="gold" className="w-full" disabled={loading}>
                {loading ? dict.forms.submitting : dict.forms.submit}
              </Button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
