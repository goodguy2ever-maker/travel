import { redirect } from "next/navigation";

export default function LocalizedPaymentRedirect() {
  redirect("/payment");
}
