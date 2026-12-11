import type { Metadata } from "next";
import { Suspense } from "react";
import { Spinner } from "@/components/ui/Spinner";
import { PaymentCallback } from "@/components/checkout/PaymentCallback";

export const metadata: Metadata = { title: "Confirming payment", robots: { index: false, follow: false } };

export default function PaymentCallbackPage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center"><Spinner size="lg" /></div>}>
      <PaymentCallback />
    </Suspense>
  );
}
