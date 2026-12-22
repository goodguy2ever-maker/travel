"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  Copy,
  CreditCard,
  Kanban,
  List,
  MessageSquarePlus,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  addCrmNoteAction,
  addDealTravelerAction,
  createCrmDealAction,
  deleteDealTravelerAction,
  triggerTourvisorSyncAction,
  updateCrmDealAction,
} from "@/lib/actions/crm";
import type { StaffSession } from "@/lib/auth/rbac";
import { getCrmDictionary, type CrmLocale } from "@/lib/i18n/crm-dict";
import { formatMoney, isPassportExpiringSoon } from "@/lib/utils";
import { Badge, Button, Input, Select, Textarea } from "@/components/ui/primitives";
import type {
  DealTravelerRecord,
  LeadSource,
  PaymentMethod,
  RequestNoteRecord,
  RequestRecord,
  RequestStatus,
  StaffUserRecord,
} from "@/types/database";

const STAGE_KEYS: { key: RequestStatus; dot: string }[] = [
  { key: "new", dot: "bg-amber-500" },
  { key: "contacted", dot: "bg-sky-500" },
  { key: "in_progress", dot: "bg-indigo-500" },
  { key: "offer_sent", dot: "bg-purple-500" },
  { key: "confirmed", dot: "bg-[#090F43]" },
  { key: "completed", dot: "bg-emerald-700" },
  { key: "rejected", dot: "bg-neutral-400" },
];

export function CrmPipelineClient({
  locale,
  staff,
  deals,
  notesByRequest,
  travelersByRequest,
  managers,
  migrationPending,
}: {
  locale: CrmLocale;
  staff: StaffSession;
  deals: RequestRecord[];
  notesByRequest: Record<string, RequestNoteRecord[]>;
  travelersByRequest: Record<string, DealTravelerRecord[]>;
  managers: StaffUserRecord[];
  migrationPending: boolean;
}) {
  const router = useRouter();
  const dict = getCrmDictionary(locale);
  const [viewMode, setViewMode] = useState<"kanban" | "table">("kanban");
  const [search, setSearch] = useState("");
  const [sourceFilter, setSourceFilter] = useState<string>("all");
  const [selectedDealId, setSelectedDealId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"finance" | "travelers" | "notes">("finance");
  const [newDealOpen, setNewDealOpen] = useState(false);
  const [syncingTv, setSyncingTv] = useState(false);
  const [savingDeal, setSavingDeal] = useState(false);
  const [noteDraft, setNoteDraft] = useState("");

  const [newDeal, setNewDeal] = useState({
    full_name: "",
    phone: "+998",
    email: "",
    tourists_count: 2,
    target_destination: "",
    departure_date: "",
    lead_source: "telegram" as LeadSource,
    sale_price: 0,
    cost_price: 0,
    paid_amount: 0,
    currency: "USD",
    payment_method: "ipak_yoli" as PaymentMethod,
    comment: "",
  });

  const [newTraveler, setNewTraveler] = useState({
    full_name_latin: "",
    passport_number: "",
    birth_date: "",
    passport_expires_at: "",
    nationality: "UZ",
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return deals.filter((d) => {
      if (sourceFilter !== "all" && (d.lead_source ?? "website_b2c") !== sourceFilter) {
        return false;
      }
      if (q) {
        const hay = [
          d.reference_code,
          d.full_name,
          d.phone,
          d.target_destination ?? "",
          d.tour_title ?? "",
          d.tourvisor_payload?.hotel ?? "",
          d.contract_number ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [deals, search, sourceFilter]);

  const selectedDeal = useMemo(
    () => deals.find((d) => d.id === selectedDealId) ?? null,
    [deals, selectedDealId]
  );

  const [editDraft, setEditDraft] = useState<{
    status: RequestStatus;
    assigned_to: string;
    sale_price: string;
    cost_price: string;
    paid_amount: string;
    currency: string;
    payment_method: string;
    departure_date: string;
    next_follow_up_at: string;
    contract_number: string;
  } | null>(null);

  function openDealDrawer(deal: RequestRecord) {
    setSelectedDealId(deal.id);
    setActiveTab("finance");
    setEditDraft({
      status: deal.status,
      assigned_to: deal.assigned_to ?? "",
      sale_price: String(deal.sale_price ?? 0),
      cost_price: String(deal.cost_price ?? 0),
      paid_amount: String(deal.paid_amount ?? 0),
      currency: deal.currency ?? "USD",
      payment_method: deal.payment_method ?? "ipak_yoli",
      departure_date: deal.departure_date ?? deal.preferred_date ?? "",
      next_follow_up_at: deal.next_follow_up_at?.slice(0, 10) ?? "",
      contract_number: deal.contract_number ?? "",
    });
  }

  const canSeeMargin = staff.role === "admin" || staff.crmRole === "director";

  const metrics = useMemo(() => {
    const active = filtered.filter((d) => d.status !== "rejected");
    const totalSales = active.reduce((s, d) => s + Number(d.sale_price ?? 0), 0);
    const totalPaid = active.reduce((s, d) => s + Number(d.paid_amount ?? 0), 0);
    const totalCost = active.reduce((s, d) => s + Number(d.cost_price ?? 0), 0);
    return {
      count: active.length,
      totalSales,
      totalPaid,
      totalDebt: Math.max(0, totalSales - totalPaid),
      totalMargin: totalSales - totalCost,
    };
  }, [filtered]);

  async function handleSaveDeal(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedDeal || !editDraft) return;
    setSavingDeal(true);
    try {
      const res = await updateCrmDealAction(selectedDeal.id, {
        status: editDraft.status,
        assigned_to: editDraft.assigned_to || null,
        branch_code: "fergana",
        sale_price: Number(editDraft.sale_price) || 0,
        cost_price: Number(editDraft.cost_price) || 0,
        paid_amount: Number(editDraft.paid_amount) || 0,
        currency: editDraft.currency || "USD",
        payment_method: (editDraft.payment_method || null) as PaymentMethod | null,
        departure_date: editDraft.departure_date || null,
        next_follow_up_at: editDraft.next_follow_up_at || null,
        contract_number: editDraft.contract_number.trim() || null,
      });
      if (!res.ok) return toast.error(res.error);
      toast.success(locale === "uz" ? "Bitim saqlandi" : "Сделка сохранена");
      router.refresh();
    } finally {
      setSavingDeal(false);
    }
  }

  async function handleQuickStageMove(dealId: string, status: RequestStatus) {
    const res = await updateCrmDealAction(dealId, { status });
    if (!res.ok) return toast.error(res.error);
    toast.success(locale === "uz" ? "Bosqich yangilandi" : "Этап обновлён");
    router.refresh();
  }

  async function handleCreateDeal(e: React.FormEvent) {
    e.preventDefault();
    setSavingDeal(true);
    try {
      const res = await createCrmDealAction({ ...newDeal, branch_code: "fergana" });
      if (!res.ok) return toast.error(res.error);
      toast.success(locale === "uz" ? "Yangi bitim yaratildi" : "Новая сделка создана");
      setNewDealOpen(false);
      setNewDeal({
        ...newDeal,
        full_name: "",
        phone: "+998",
        email: "",
        target_destination: "",
        comment: "",
        sale_price: 0,
        cost_price: 0,
        paid_amount: 0,
      });
      router.refresh();
    } finally {
      setSavingDeal(false);
    }
  }

  async function handleAddTraveler(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedDeal) return;
    const res = await addDealTravelerAction({
      request_id: selectedDeal.id,
      ...newTraveler,
    });
    if (!res.ok) return toast.error(res.error);
    toast.success(locale === "uz" ? "Turist qo'shildi" : "Турист добавлен");
    setNewTraveler({
      full_name_latin: "",
      passport_number: "",
      birth_date: "",
      passport_expires_at: "",
      nationality: "UZ",
    });
    router.refresh();
  }

  async function handleDeleteTraveler(travelerId: string) {
    const res = await deleteDealTravelerAction(travelerId);
    if (!res.ok) return toast.error(res.error);
    toast.success(locale === "uz" ? "O'chirildi" : "Удалено");
    router.refresh();
  }

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedDeal || !noteDraft.trim()) return;
    const res = await addCrmNoteAction(selectedDeal.id, noteDraft);
    if (!res.ok) return toast.error(res.error);
    setNoteDraft("");
    toast.success(locale === "uz" ? "Eslatma qo'shildi" : "Заметка добавлена");
    router.refresh();
  }

  async function handleSyncTourvisor() {
    setSyncingTv(true);
    try {
      const res = await triggerTourvisorSyncAction();
      if (!res.ok) return toast.error(res.error);
      toast.success(`Tourvisor: +${res.imported} / skip ${res.skipped}`);
      router.refresh();
    } finally {
      setSyncingTv(false);
    }
  }

  function handleCopyPaymentLink() {
    const url = `${window.location.origin}/payment`;
    navigator.clipboard.writeText(url);
    toast.success(url);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#101D2C]">
            {dict.pipeline.title}
          </h1>
          <p className="mt-0.5 text-xs sm:text-sm text-[#222831]/65">
            {dict.pipeline.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(staff.role === "admin" || staff.crmRole === "director") && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleSyncTourvisor}
              disabled={syncingTv}
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncingTv ? "animate-spin" : ""}`} />
              {syncingTv ? dict.pipeline.syncing : dict.pipeline.syncTourvisor}
            </Button>
          )}

          <Button
            type="button"
            variant="primary"
            size="sm"
            onClick={() => setNewDealOpen(true)}
          >
            <Plus className="h-4 w-4" />
            {dict.pipeline.newDeal}
          </Button>
        </div>
      </div>

      {migrationPending && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
          SQL migration pending: <code className="font-mono">202612210001_crm_and_visitor_analytics.sql</code>
        </div>
      )}

      {/* Minimalistic KPI Row */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-xl border border-[#101D2C]/10 bg-white p-4">
          <p className="text-xs text-[#222831]/60">{dict.pipeline.activeDeals}</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#101D2C]">
            {metrics.count}
          </p>
        </div>
        <div className="rounded-xl border border-[#101D2C]/10 bg-white p-4">
          <p className="text-xs text-[#222831]/60">{dict.pipeline.salesTotal}</p>
          <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#101D2C]">
            {formatMoney(metrics.totalSales, "USD", locale)}
          </p>
        </div>
        <div className="rounded-xl border border-[#101D2C]/10 bg-white p-4">
          <p className="text-xs text-[#222831]/60">{dict.pipeline.paidDebt}</p>
          <p className="mt-1 font-display text-lg sm:text-xl font-bold tabular-nums text-[#090F43]">
            {formatMoney(metrics.totalPaid, "USD", locale)}
            <span className="ml-1.5 text-xs font-medium text-[#D94436]">
              / -{formatMoney(metrics.totalDebt, "USD", locale)}
            </span>
          </p>
        </div>
        {canSeeMargin ? (
          <div className="rounded-xl border border-[#101D2C]/10 bg-white p-4">
            <p className="text-xs text-[#222831]/60">{dict.pipeline.margin}</p>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-[#090F43]">
              {formatMoney(metrics.totalMargin, "USD", locale)}
            </p>
          </div>
        ) : (
          <div className="rounded-xl border border-[#101D2C]/10 bg-white p-4">
            <p className="text-xs text-[#222831]/60">{dict.pipeline.officeLabel}</p>
            <p className="mt-1 font-display text-lg font-bold text-[#101D2C]">
              {dict.pipeline.officeName}
            </p>
          </div>
        )}
      </div>

      {/* Filters & View Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#101D2C]/10 bg-white p-3.5">
        <div className="flex flex-1 flex-wrap items-center gap-2.5 min-w-[260px]">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#222831]/40" />
            <Input
              className="pl-9 h-9 text-xs"
              placeholder={dict.pipeline.searchPlaceholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <Select
            className="h-9 w-40 text-xs"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value)}
          >
            <option value="all">{dict.pipeline.allSources}</option>
            {(Object.keys(dict.sources) as LeadSource[]).map((k) => (
              <option key={k} value={k}>
                {dict.sources[k]}
              </option>
            ))}
          </Select>
        </div>

        <div className="inline-flex rounded-lg border border-[#101D2C]/10 bg-[#FAF8F5] p-0.5">
          <button
            type="button"
            onClick={() => setViewMode("kanban")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              viewMode === "kanban" ? "bg-white text-[#101D2C] shadow-sm" : "text-[#222831]/65"
            }`}
          >
            <Kanban className="h-3.5 w-3.5" />
            {dict.pipeline.kanban}
          </button>
          <button
            type="button"
            onClick={() => setViewMode("table")}
            className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold cursor-pointer ${
              viewMode === "table" ? "bg-white text-[#101D2C] shadow-sm" : "text-[#222831]/65"
            }`}
          >
            <List className="h-3.5 w-3.5" />
            {dict.pipeline.list}
          </button>
        </div>
      </div>

      {/* KANBAN BOARD */}
      {viewMode === "kanban" ? (
        <div className="flex gap-3.5 overflow-x-auto pb-4">
          {STAGE_KEYS.map((stage) => {
            const items = filtered.filter((d) => d.status === stage.key);
            return (
              <div
                key={stage.key}
                className="w-[290px] shrink-0 rounded-xl border border-[#101D2C]/10 bg-[#F4F1EA]/70 p-3 space-y-3"
              >
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${stage.dot}`} />
                    <span className="text-xs font-bold text-[#101D2C]">
                      {dict.stages[stage.key]}
                    </span>
                  </div>
                  <span className="rounded-full bg-white px-2 py-0.5 text-xs font-semibold tabular-nums text-[#222831]/70 border border-[#101D2C]/8">
                    {items.length}
                  </span>
                </div>

                <div className="space-y-2.5 max-h-[68vh] overflow-y-auto pr-0.5">
                  {items.map((deal) => {
                    const travelers = travelersByRequest[deal.id] ?? [];
                    const passportWarn = travelers.some((t) =>
                      isPassportExpiringSoon(t.passport_expires_at, deal.departure_date ?? deal.preferred_date)
                    );
                    const debt = Math.max(
                      0,
                      Number(deal.sale_price ?? 0) - Number(deal.paid_amount ?? 0)
                    );
                    return (
                      <div
                        key={deal.id}
                        onClick={() => openDealDrawer(deal)}
                        className="cursor-pointer rounded-lg border border-[#101D2C]/10 bg-white p-3.5 space-y-2 transition-all hover:border-[#D94436]/50 hover:shadow-sm"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#222831]/60">
                          <span className="font-mono font-semibold">{deal.reference_code}</span>
                          <span className="rounded bg-[#FAF8F5] px-1.5 py-0.5 font-medium text-[#101D2C] border border-[#101D2C]/8">
                            {dict.sources[deal.lead_source ?? "website_b2c"]}
                          </span>
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-[#101D2C] leading-snug">
                            {deal.full_name}
                          </p>
                          <p className="text-xs tabular-nums text-[#222831]/65">{deal.phone}</p>
                        </div>

                        <p className="text-xs text-[#222831]/80 line-clamp-2">
                          {deal.tourvisor_payload?.hotel ??
                            deal.tour_title ??
                            deal.target_destination ??
                            "—"}
                        </p>

                        <div className="flex items-center justify-between border-t border-[#101D2C]/8 pt-2 text-xs tabular-nums">
                          <span className="font-bold text-[#101D2C]">
                            {Number(deal.sale_price ?? 0) > 0
                              ? formatMoney(Number(deal.sale_price), deal.currency ?? "USD", locale)
                              : dict.pipeline.priceUnset}
                          </span>
                          {debt > 0 && Number(deal.sale_price ?? 0) > 0 && (
                            <span className="text-[11px] font-semibold text-[#D94436]">
                              {dict.pipeline.debtPrefix} {formatMoney(debt, deal.currency ?? "USD", locale)}
                            </span>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-2 text-[11px] text-[#222831]/60">
                          <span className="truncate">
                            {deal.assigned_to_name ?? dict.pipeline.unassigned}
                          </span>
                          {passportWarn && (
                            <span className="inline-flex items-center gap-0.5 text-[#D94436] font-semibold">
                              <AlertTriangle className="h-3 w-3" />
                              {dict.pipeline.passportShortWarn}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}

                  {items.length === 0 && (
                    <div className="rounded-lg border border-dashed border-[#101D2C]/12 py-6 text-center text-xs text-[#222831]/45">
                      {dict.pipeline.emptyColumn}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* TABLE VIEW */
        <div className="overflow-x-auto rounded-xl border border-[#101D2C]/10 bg-white">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-[#101D2C]/10 bg-[#FAF8F5] text-[#222831]/65 uppercase">
              <tr>
                <th className="px-4 py-3">{dict.pipeline.colCodeSource}</th>
                <th className="px-4 py-3">{dict.pipeline.colClient}</th>
                <th className="px-4 py-3">{dict.pipeline.colTour}</th>
                <th className="px-4 py-3">{dict.pipeline.colStage}</th>
                <th className="px-4 py-3">{dict.pipeline.colFinance}</th>
                <th className="px-4 py-3">{dict.pipeline.colManager}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#101D2C]/8">
              {filtered.map((deal) => (
                <tr
                  key={deal.id}
                  onClick={() => openDealDrawer(deal)}
                  className="cursor-pointer hover:bg-[#FAF8F5]"
                >
                  <td className="px-4 py-3">
                    <div className="font-mono font-semibold text-[#101D2C]">
                      {deal.reference_code}
                    </div>
                    <span className="text-[11px] text-[#222831]/60">
                      {dict.sources[deal.lead_source ?? "website_b2c"]}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-semibold text-[#101D2C]">{deal.full_name}</div>
                    <div className="tabular-nums text-[#222831]/65">{deal.phone}</div>
                  </td>
                  <td className="px-4 py-3 max-w-[260px] truncate">
                    {deal.tourvisor_payload?.hotel ??
                      deal.tour_title ??
                      deal.target_destination ??
                      "—"}
                  </td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <Select
                      className="h-8 text-xs w-40"
                      value={deal.status}
                      onChange={(e) =>
                        handleQuickStageMove(deal.id, e.target.value as RequestStatus)
                      }
                    >
                      {STAGE_KEYS.map((st) => (
                        <option key={st.key} value={st.key}>
                          {dict.stages[st.key]}
                        </option>
                      ))}
                    </Select>
                  </td>
                  <td className="px-4 py-3 tabular-nums">
                    <div className="font-semibold text-[#101D2C]">
                      {formatMoney(Number(deal.sale_price ?? 0), deal.currency ?? "USD", locale)}
                    </div>
                    <div className="text-[#090F43]">
                      {formatMoney(Number(deal.paid_amount ?? 0), deal.currency ?? "USD", locale)}
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-[#101D2C]">
                    {deal.assigned_to_name ?? dict.pipeline.unassigned}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* NEW DEAL MODAL */}
      {newDealOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleCreateDeal}
            className="w-full max-w-lg rounded-2xl border border-[#101D2C]/10 bg-white p-6 shadow-xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#101D2C]/10 pb-3">
              <h2 className="font-display text-xl font-bold text-[#101D2C]">
                {dict.pipeline.newDealTitle}
              </h2>
              <button
                type="button"
                onClick={() => setNewDealOpen(false)}
                className="text-[#222831]/55 hover:text-[#101D2C]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium">{dict.pipeline.clientName}</label>
                <Input
                  required
                  value={newDeal.full_name}
                  onChange={(e) => setNewDeal({ ...newDeal, full_name: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">{dict.pipeline.phone}</label>
                <Input
                  required
                  value={newDeal.phone}
                  onChange={(e) => setNewDeal({ ...newDeal, phone: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">{dict.pipeline.source}</label>
                <Select
                  value={newDeal.lead_source}
                  onChange={(e) =>
                    setNewDeal({ ...newDeal, lead_source: e.target.value as LeadSource })
                  }
                >
                  {(["telegram", "instagram", "phone", "walk_in", "website_b2b"] as LeadSource[]).map(
                    (src) => (
                      <option key={src} value={src}>
                        {dict.sources[src]}
                      </option>
                    )
                  )}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">{dict.pipeline.touristsCount}</label>
                <Input
                  type="number"
                  min={1}
                  value={newDeal.tourists_count}
                  onChange={(e) =>
                    setNewDeal({ ...newDeal, tourists_count: Number(e.target.value) || 1 })
                  }
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium">
                  {dict.pipeline.destinationLabel}
                </label>
                <Input
                  value={newDeal.target_destination}
                  onChange={(e) =>
                    setNewDeal({ ...newDeal, target_destination: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">{dict.pipeline.departureDate}</label>
                <Input
                  type="date"
                  value={newDeal.departure_date}
                  onChange={(e) => setNewDeal({ ...newDeal, departure_date: e.target.value })}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">{dict.pipeline.salePrice} (USD)</label>
                <Input
                  type="number"
                  min={0}
                  value={newDeal.sale_price}
                  onChange={(e) =>
                    setNewDeal({ ...newDeal, sale_price: Number(e.target.value) || 0 })
                  }
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium">{dict.pipeline.advanceLabel}</label>
                <Input
                  type="number"
                  min={0}
                  value={newDeal.paid_amount}
                  onChange={(e) =>
                    setNewDeal({ ...newDeal, paid_amount: Number(e.target.value) || 0 })
                  }
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium">{dict.pipeline.commentLabel}</label>
              <Textarea
                rows={2}
                value={newDeal.comment}
                onChange={(e) => setNewDeal({ ...newDeal, comment: e.target.value })}
              />
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="ghost" onClick={() => setNewDealOpen(false)}>
                {dict.pipeline.cancel}
              </Button>
              <Button type="submit" variant="primary" disabled={savingDeal}>
                {savingDeal ? dict.pipeline.saving : dict.pipeline.createDealBtn}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* DEAL WORKSPACE SLIDE-OVER */}
      {selectedDeal && editDraft && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/45">
          <div className="h-full w-full max-w-2xl bg-white shadow-2xl flex flex-col overflow-hidden">
            <div className="flex items-start justify-between gap-4 border-b border-[#101D2C]/10 bg-[#FAF8F5] px-6 py-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold text-[#9c7d44]">
                    {selectedDeal.reference_code}
                  </span>
                  <Badge variant="default">
                    {dict.sources[selectedDeal.lead_source ?? "website_b2c"]}
                  </Badge>
                  {selectedDeal.tourvisor_order_id && (
                    <Badge variant="gold">TV #{selectedDeal.tourvisor_order_id}</Badge>
                  )}
                </div>
                <h2 className="mt-1 font-display text-xl font-bold text-[#101D2C]">
                  {selectedDeal.full_name}
                </h2>
                <p className="text-xs tabular-nums text-[#222831]/70">
                  {selectedDeal.phone} {selectedDeal.email ? `• ${selectedDeal.email}` : ""} •{" "}
                  {selectedDeal.tourists_count} {dict.departures.touristsLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedDealId(null)}
                className="rounded-lg p-1.5 text-[#222831]/60 hover:bg-white hover:text-[#101D2C]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex border-b border-[#101D2C]/10 px-6 gap-6 text-xs font-semibold">
              {[
                { key: "finance", label: dict.pipeline.tabFinance },
                {
                  key: "travelers",
                  label: `${dict.pipeline.tabTravelers} (${(travelersByRequest[selectedDeal.id] ?? []).length})`,
                },
                {
                  key: "notes",
                  label: `${dict.pipeline.tabNotes} (${(notesByRequest[selectedDeal.id] ?? []).length})`,
                },
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTab(t.key as typeof activeTab)}
                  className={`py-3 border-b-2 cursor-pointer transition-colors ${
                    activeTab === t.key
                      ? "border-[#D94436] text-[#D94436]"
                      : "border-transparent text-[#222831]/60 hover:text-[#101D2C]"
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {selectedDeal.tourvisor_payload && (
                <div className="rounded-xl border border-[#101D2C]/10 bg-[#FAF8F5] p-4 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#101D2C]">
                      Tourvisor ({selectedDeal.tourvisor_payload.operator})
                    </span>
                    <span className="text-[#222831]/65">
                      {selectedDeal.tourvisor_payload.flydate} ({selectedDeal.tourvisor_payload.nights})
                    </span>
                  </div>
                  <p className="font-semibold text-[#D94436]">
                    {selectedDeal.tourvisor_payload.hotel} — {selectedDeal.tourvisor_payload.country},{" "}
                    {selectedDeal.tourvisor_payload.region}
                  </p>
                  <p className="text-[#222831]/75">
                    {selectedDeal.tourvisor_payload.meal ?? "—"} •{" "}
                    {selectedDeal.tourvisor_payload.room ?? "—"} •{" "}
                    {selectedDeal.tourvisor_payload.placement ?? "—"}
                  </p>
                </div>
              )}

              {activeTab === "finance" && (
                <form onSubmit={handleSaveDeal} className="space-y-5">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#222831]/75">
                        {dict.pipeline.stageLabel}
                      </label>
                      <Select
                        value={editDraft.status}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, status: e.target.value as RequestStatus })
                        }
                      >
                        {STAGE_KEYS.map((st) => (
                          <option key={st.key} value={st.key}>
                            {dict.stages[st.key]}
                          </option>
                        ))}
                      </Select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#222831]/75">
                        {dict.pipeline.assigneeLabel}
                      </label>
                      <Select
                        disabled={staff.role !== "admin" && staff.crmRole === "manager"}
                        value={editDraft.assigned_to}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, assigned_to: e.target.value })
                        }
                      >
                        <option value="">{dict.pipeline.unassigned}</option>
                        {managers.map((m) => (
                          <option key={m.id} value={m.id}>
                            {m.full_name}
                          </option>
                        ))}
                      </Select>
                    </div>
                  </div>

                  <div className="rounded-xl border border-[#101D2C]/10 bg-[#FAF8F5] p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-bold text-[#101D2C] flex items-center gap-1.5">
                        <CreditCard className="h-4 w-4 text-[#090F43]" />
                        {dict.pipeline.financeTitle}
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyPaymentLink}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#101D2C]/15 bg-white px-2.5 py-1 text-xs font-semibold text-[#101D2C] hover:border-[#090F43] hover:text-[#090F43] cursor-pointer"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        {dict.pipeline.copyPayment}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                      <div>
                        <label className="mb-1 block text-[11px] text-[#222831]/70">
                          {dict.pipeline.salePrice}
                        </label>
                        <Input
                          type="number"
                          min={0}
                          step="0.01"
                          value={editDraft.sale_price}
                          onChange={(e) =>
                            setEditDraft({ ...editDraft, sale_price: e.target.value })
                          }
                        />
                      </div>

                      {canSeeMargin && (
                        <div>
                          <label className="mb-1 block text-[11px] text-[#222831]/70">
                            {dict.pipeline.costPrice}
                          </label>
                          <Input
                            type="number"
                            min={0}
                            step="0.01"
                            value={editDraft.cost_price}
                            onChange={(e) =>
                              setEditDraft({ ...editDraft, cost_price: e.target.value })
                            }
                          />
                        </div>
                      )}

                      <div>
                        <label className="mb-1 block text-[11px] text-[#222831]/70">
                          {dict.pipeline.paidAmount}
                        </label>
                        <Input
                          type="number"
                          min={0}
                          step="0.01"
                          value={editDraft.paid_amount}
                          onChange={(e) =>
                            setEditDraft({ ...editDraft, paid_amount: e.target.value })
                          }
                        />
                      </div>

                      <div>
                        <label className="mb-1 block text-[11px] text-[#222831]/70">
                          {dict.pipeline.paymentMethod}
                        </label>
                        <Select
                          value={editDraft.payment_method}
                          onChange={(e) =>
                            setEditDraft({ ...editDraft, payment_method: e.target.value })
                          }
                        >
                          {(Object.keys(dict.payments) as PaymentMethod[]).map((pm) => (
                            <option key={pm} value={pm}>
                              {dict.payments[pm]}
                            </option>
                          ))}
                        </Select>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#101D2C]/10 pt-3 text-xs tabular-nums">
                      <div>
                        <span className="text-[#222831]/65">{dict.pipeline.remainingDebt} </span>
                        <span className="font-bold text-[#D94436]">
                          {formatMoney(
                            Math.max(
                              0,
                              (Number(editDraft.sale_price) || 0) -
                                (Number(editDraft.paid_amount) || 0)
                            ),
                            editDraft.currency,
                            locale
                          )}
                        </span>
                      </div>
                      {canSeeMargin && (
                        <div>
                          <span className="text-[#222831]/65">{dict.pipeline.profitMargin} </span>
                          <span className="font-bold text-[#090F43]">
                            {formatMoney(
                              (Number(editDraft.sale_price) || 0) -
                                (Number(editDraft.cost_price) || 0),
                              editDraft.currency,
                              locale
                            )}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#222831]/75">
                        {dict.pipeline.departureDate}
                      </label>
                      <Input
                        type="date"
                        value={editDraft.departure_date}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, departure_date: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#222831]/75">
                        {dict.pipeline.followUpDate}
                      </label>
                      <Input
                        type="date"
                        value={editDraft.next_follow_up_at}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, next_follow_up_at: e.target.value })
                        }
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-medium text-[#222831]/75">
                        {dict.pipeline.contractNumber}
                      </label>
                      <Input
                        placeholder="DT-2026-041"
                        value={editDraft.contract_number}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, contract_number: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button type="submit" variant="primary" disabled={savingDeal}>
                      {savingDeal ? dict.pipeline.saving : dict.pipeline.saveChanges}
                    </Button>
                  </div>
                </form>
              )}

              {activeTab === "travelers" && (
                <div className="space-y-5">
                  <form
                    onSubmit={handleAddTraveler}
                    className="rounded-xl border border-[#101D2C]/10 bg-[#FAF8F5] p-4 space-y-3"
                  >
                    <p className="text-xs font-bold text-[#101D2C] flex items-center gap-1.5">
                      <UserPlus className="h-4 w-4 text-[#D94436]" />
                      {dict.pipeline.addTravelerTitle}
                    </p>
                    <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                      <Input
                        required
                        placeholder="IVANOV IVAN"
                        value={newTraveler.full_name_latin}
                        onChange={(e) =>
                          setNewTraveler({ ...newTraveler, full_name_latin: e.target.value })
                        }
                      />
                      <Input
                        placeholder="FA1234567"
                        value={newTraveler.passport_number}
                        onChange={(e) =>
                          setNewTraveler({ ...newTraveler, passport_number: e.target.value })
                        }
                      />
                      <Input
                        type="date"
                        value={newTraveler.birth_date}
                        onChange={(e) =>
                          setNewTraveler({ ...newTraveler, birth_date: e.target.value })
                        }
                      />
                      <Input
                        type="date"
                        value={newTraveler.passport_expires_at}
                        onChange={(e) =>
                          setNewTraveler({
                            ...newTraveler,
                            passport_expires_at: e.target.value,
                          })
                        }
                      />
                    </div>
                    <Button type="submit" variant="primary" size="sm">
                      {dict.pipeline.addTravelerBtn}
                    </Button>
                  </form>

                  <div className="space-y-2.5">
                    {(travelersByRequest[selectedDeal.id] ?? []).map((t) => {
                      const warn = isPassportExpiringSoon(
                        t.passport_expires_at,
                        selectedDeal.departure_date ?? selectedDeal.preferred_date
                      );
                      return (
                        <div
                          key={t.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-[#101D2C]/10 bg-white p-3.5 text-xs"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-[#101D2C]">
                                {t.full_name_latin}
                              </span>
                              {warn && (
                                <Badge variant="danger">{dict.pipeline.passportShortWarn}</Badge>
                              )}
                            </div>
                            <p className="mt-1 tabular-nums text-[#222831]/70">
                              {t.passport_number ?? "—"} • {t.passport_expires_at ?? "—"} •{" "}
                              {t.birth_date ?? "—"}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteTraveler(t.id)}
                            className="text-red-500 hover:text-red-700 cursor-pointer p-1"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      );
                    })}
                    {(travelersByRequest[selectedDeal.id] ?? []).length === 0 && (
                      <p className="text-xs text-[#222831]/55">{dict.pipeline.noTravelers}</p>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "notes" && (
                <div className="space-y-4">
                  {selectedDeal.comment && (
                    <div className="rounded-xl border border-[#101D2C]/10 bg-[#FAF8F5] p-3.5 text-xs text-[#222831]/85">
                      <span className="font-semibold text-[#101D2C]">
                        {dict.pipeline.clientComment}{" "}
                      </span>
                      {selectedDeal.comment}
                    </div>
                  )}

                  <form onSubmit={handleAddNote} className="space-y-2.5">
                    <Textarea
                      rows={3}
                      placeholder={dict.pipeline.notePlaceholder}
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                    />
                    <Button type="submit" variant="primary" size="sm">
                      <MessageSquarePlus className="h-4 w-4" />
                      {dict.pipeline.addNoteBtn}
                    </Button>
                  </form>

                  <div className="space-y-2.5">
                    {(notesByRequest[selectedDeal.id] ?? []).map((n) => (
                      <div
                        key={n.id}
                        className="rounded-xl border border-[#101D2C]/10 bg-white p-3 text-xs space-y-1"
                      >
                        <div className="flex justify-between text-[#222831]/55">
                          <span className="font-semibold text-[#101D2C]">
                            {n.author_name ?? "—"}
                          </span>
                          <span className="tabular-nums">
                            {n.created_at.slice(0, 16).replace("T", " ")}
                          </span>
                        </div>
                        <p className="text-[#101D2C]">{n.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
