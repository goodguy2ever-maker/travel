"use client";

import { useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Lock, ShieldAlert } from "lucide-react";
import { toast } from "sonner";
import { loginAdminAction } from "@/lib/actions/admin";
import { Button, Input, Select } from "@/components/ui/primitives";
import type { AppRole } from "@/types/database";

export function AdminLoginClient({
  supabaseConfigured,
  nextPath,
}: {
  supabaseConfigured: boolean;
  nextPath?: string;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [demoRole, setDemoRole] = useState<AppRole>("admin");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await loginAdminAction(
        supabaseConfigured ? { email, password } : { demoRole }
      );
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Добро пожаловать в систему Dilrabo");
      const target =
        nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : "/admin";
      router.push(target);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#101D2C] p-4">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#F8F7F3] p-8 shadow-2xl space-y-6">
        <div className="flex items-center gap-3.5">
          <Image
            src="/images/dilrabo-logo.png"
            alt="Dilrabo Travel"
            width={247}
            height={196}
            className="h-14 w-auto object-contain"
          />
          <div>
            <h1 className="font-display text-xl font-semibold text-[#101D2C]">
              Dilrabo CMS
            </h1>
            <p className="text-xs text-[#222831]/65">Staff &amp; Operations Portal</p>
          </div>
        </div>

        {!supabaseConfigured && (
          <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-900 flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <span>
              <strong>Local Preview Mode:</strong> Supabase env vars are not set in{" "}
              <code>.env.local</code>. Choose a staff role below to test RBAC locally.
            </span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {supabaseConfigured ? (
            <>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#101D2C]">
                  Email
                </label>
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@dilrabo.com"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-[#101D2C]">
                  Password
                </label>
                <Input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </>
          ) : (
            <div>
              <label className="mb-1.5 block text-xs font-medium text-[#101D2C]">
                Preview Role (RBAC)
              </label>
              <Select
                value={demoRole}
                onChange={(e) => setDemoRole(e.target.value as AppRole)}
              >
                <option value="admin">Admin — Полный доступ</option>
                <option value="manager">Manager — Заявки и клиенты</option>
                <option value="content_manager">
                  Content Manager — Туры, направления, контент
                </option>
              </Select>
            </div>
          )}

          <Button type="submit" variant="primary" size="lg" className="w-full" disabled={loading}>
            <Lock className="h-4 w-4 text-[#C6A66B]" />
            {loading ? "Signing in..." : "Sign In to Admin"}
          </Button>
        </form>
      </div>
    </div>
  );
}
