import type { Metadata } from "next";
import { cookies } from "next/headers";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "岐黄学堂 | Qihuang Academy — 海外中医知识付费平台",
    template: "%s | 岐黄学堂 Qihuang Academy",
  },
  description:
    "传承千年智慧，弘扬中医文化。海外中医知识付费平台，提供专业中医视频课程与图文专栏。Professional TCM knowledge platform offering video courses and written columns for overseas learners.",
  keywords: [
    "中医", "中医药", "针灸", "推拿", "养生",
    "TCM", "Traditional Chinese Medicine", "Acupuncture",
    "中医课程", "TCM courses", "中医在线学习",
  ],
  authors: [{ name: "Qihuang Academy" }],
  creator: "Qihuang Academy",
  openGraph: {
    type: "website",
    locale: "zh_CN",
    alternateLocale: "en_US",
    url: "https://qihuang.academy",
    siteName: "岐黄学堂 Qihuang Academy",
    title: "岐黄学堂 Qihuang Academy — 海外中医知识付费平台",
    description:
      "传承千年智慧，弘扬中医文化。海外中医知识付费平台，提供专业中医视频课程与图文专栏。",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "岐黄学堂 Qihuang Academy",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "岐黄学堂 Qihuang Academy",
    description: "海外中医知识付费平台 | Professional TCM Knowledge Platform",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
    languages: {
      "zh-CN": "/",
      en: "/",
    },
  },
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const cookieStore = await cookies();
  const lang = cookieStore.get("lang")?.value === "en" ? "en" : "zh-CN";

  return (
    <html lang={lang} className="h-full">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@400;700&family=ZCOOL+XiaoWei&family=Ma+Shan+Zheng&display=swap"
          rel="stylesheet"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "EducationalOrganization",
              name: "岐黄学堂 Qihuang Academy",
              description:
                "传承千年智慧，弘扬中医文化。海外中医知识付费平台，提供专业中医视频课程与图文专栏。",
              url: "https://qihuang.academy",
              email: "contact@qihuang.academy",
              sameAs: [],
            }),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col bg-paper-texture">
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
