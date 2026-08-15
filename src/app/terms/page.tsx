import type { Metadata } from "next";
import LegalDoc from "@/components/LegalDoc";

export const metadata: Metadata = {
  title: "Terms of Service | 服务条款 - Qihuang Academy",
  description:
    "Terms of Service of Qihuang Academy — accounts, purchases, intellectual property, and acceptable use.",
};

export default function TermsPage() {
  return <LegalDoc docKey="terms" />;
}
