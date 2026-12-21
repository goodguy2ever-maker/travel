import type { Metadata } from "next";
import { PaymentRedirectClient } from "@/components/public/PaymentRedirectClient";
import { PAYMENT_GATEWAY_URL } from "@/lib/data/defaults";
import { getSiteUrl } from "@/lib/utils";

export const metadata: Metadata = {
  title: {
    absolute: "Dilrabo Travel Payment",
  },
  description:
    "Dilrabo Travel — расмий онлайн-тўлов саҳифаси (Ipak Yo‘li Bank). Официальная страница оплаты туров Dilrabo Travel.",
  robots: {
    index: false,
    follow: false,
  },
  openGraph: {
    title: "Dilrabo Travel Payment",
    description: "Официальная страница оплаты туров Dilrabo Travel (Ipak Yo‘li Bank)",
    url: `${getSiteUrl()}/payment`,
    siteName: "Dilrabo Travel",
    images: [
      {
        url: `${getSiteUrl()}/images/dilrabo-logo.png`,
        alt: "Dilrabo Travel Payment",
      },
    ],
  },
};

export default function PaymentPage() {
  return (
    <>
      <meta httpEquiv="refresh" content={`1;url=${PAYMENT_GATEWAY_URL}`} />
      <PaymentRedirectClient paymentUrl={PAYMENT_GATEWAY_URL} />
    </>
  );
}
