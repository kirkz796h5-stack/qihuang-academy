import type { Metadata } from "next";
import LegalDoc from "@/components/LegalDoc";

export const metadata: Metadata = {
  title: "Privacy Policy | 隐私政策 - Qihuang Academy",
  description:
    "Privacy Policy of Qihuang Academy — how we collect, use, and protect your personal information (GDPR/CCPA compliant).",
};

export default function PrivacyPage() {
  return <LegalDoc docKey="privacy" />;
}
