import type { Metadata } from "next";
import LegalDoc from "@/components/LegalDoc";

export const metadata: Metadata = {
  title: "Refund Policy | 退款政策 - Qihuang Academy",
  description:
    "Refund Policy of Qihuang Academy — 7-day refund window for digital courses and columns under 20% progress.",
};

export default function RefundPage() {
  return <LegalDoc docKey="refund" />;
}
