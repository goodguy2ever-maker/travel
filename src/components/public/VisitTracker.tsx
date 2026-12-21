"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "@/types/database";

export function VisitTracker({ locale }: { locale: Locale }) {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    if (pathname.startsWith("/admin") || pathname.startsWith("/crm")) return;

    const storageKey = `sh_visit_${pathname}`;
    try {
      if (window.sessionStorage.getItem(storageKey)) return;
      window.sessionStorage.setItem(storageKey, "1");
    } catch {
      // Ignore storage failures in private browsing
    }

    let referrerHost: string | undefined;
    try {
      if (document.referrer) {
        const refUrl = new URL(document.referrer);
        if (refUrl.host !== window.location.host) {
          referrerHost = refUrl.host;
        }
      }
    } catch {
      referrerHost = undefined;
    }

    const payload = JSON.stringify({
      path: pathname,
      locale,
      referrerHost,
    });

    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" });
      navigator.sendBeacon("/api/analytics/visit", blob);
    } else {
      fetch("/api/analytics/visit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  }, [pathname, locale]);

  return null;
}
