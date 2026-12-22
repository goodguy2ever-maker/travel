"use client";

import { useEffect } from "react";
import Image from "next/image";
import { ExternalLink, ShieldCheck } from "lucide-react";

interface PaymentRedirectClientProps {
  paymentUrl: string;
}

export function PaymentRedirectClient({ paymentUrl }: PaymentRedirectClientProps) {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      window.location.replace(paymentUrl);
    }, 350);
    return () => window.clearTimeout(timer);
  }, [paymentUrl]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-[#FAF8F5] px-4 py-12 text-[#222222]">
      <div className="w-full max-w-md rounded-xl border border-[#E7E1D8] bg-white p-7 sm:p-8 shadow-sm text-center space-y-5">
        <div className="flex justify-center">
          <Image
            src="/images/dilrabo-logo.png"
            alt="Dilrabo Travel"
            width={247}
            height={196}
            priority
            className="h-16 w-auto object-contain"
          />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-[#090F43]/10 px-3 py-1 text-xs font-semibold text-[#090F43]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Ipak Yo&apos;li Bank • Secure Payment
          </div>
          <h1 className="font-display text-2xl font-bold text-[#222222]">
            Dilrabo Travel Payment
          </h1>
          <p className="text-sm leading-relaxed text-[#555555]">
            Siz Dilrabo Travel’ning rasmiy bank to‘lov sahifasiga yo‘naltirilmoqdasiz.
            <br />
            Переадресация на официальную страницу оплаты...
          </p>
        </div>

        <a
          href={paymentUrl}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded bg-[#D94436] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#bf372a]"
        >
          <span>To&apos;lovga o&apos;tish / Перейти к оплате</span>
          <ExternalLink className="h-4 w-4" />
        </a>

        <p className="text-xs text-[#7E756A]">
          Agar sahifa avtomatik ochilmasa, yuqoridagi tugmani bosing.
        </p>
      </div>
    </main>
  );
}
