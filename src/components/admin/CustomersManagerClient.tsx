"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save, Users } from "lucide-react";
import { toast } from "sonner";
import { updateCustomerNotesAction } from "@/lib/actions/admin";
import { Badge, Button, Textarea } from "@/components/ui/primitives";
import type { CustomerRecord } from "@/types/database";

export function CustomersManagerClient({
  customers,
  requestCounts,
}: {
  customers: CustomerRecord[];
  requestCounts: Record<string, number>;
}) {
  const router = useRouter();
  const [notesMap, setNotesMap] = useState<Record<string, string>>(
    Object.fromEntries(customers.map((c) => [c.id, c.manager_notes ?? ""]))
  );

  async function saveNotes(customerId: string) {
    const res = await updateCustomerNotesAction(customerId, notesMap[customerId] ?? "");
    if (!res.ok) return toast.error(res.error);
    toast.success("Комментарий по клиенту обновлён");
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold text-[#101D2C]">
          База клиентов
        </h1>
        <p className="mt-1 text-sm text-[#222831]/70">
          Карточки автоматически создаются и обновляются при поступлении заявок с совпадающим телефоном.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {customers.map((c) => (
          <div
            key={c.id}
            className="rounded-2xl border border-[#101D2C]/10 bg-white p-6 space-y-4 shadow-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#101D2C] text-[#C6A66B]">
                  <Users className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#101D2C]">
                    {c.full_name}
                  </h2>
                  <p className="text-xs text-[#222831]/70">
                    {c.phone} {c.email ? `• ${c.email}` : ""}
                  </p>
                </div>
              </div>
              <Badge variant="gold">{requestCounts[c.id] ?? 0} заявок</Badge>
            </div>

            <p className="text-xs text-[#222831]/55">
              Первое обращение: {c.first_contact_at.slice(0, 10)}
            </p>

            <div className="space-y-2">
              <Textarea
                rows={2}
                placeholder="Заметки менеджера..."
                value={notesMap[c.id] ?? ""}
                onChange={(e) =>
                  setNotesMap((prev) => ({ ...prev, [c.id]: e.target.value }))
                }
              />
              <Button size="sm" variant="outline" onClick={() => saveNotes(c.id)}>
                <Save className="h-3.5 w-3.5" />
                Сохранить заметку
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
