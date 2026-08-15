"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CURRENCIES, convertPrice, type CurrencyCode } from "@/lib/currency";
import { t, type Lang } from "@/lib/i18n-shared";

interface PaywallProps {
  contentType: "COURSE" | "COLUMN";
  contentId: string;
  price: number;
  title: string;
  isLoggedIn: boolean;
  alreadyPurchased: boolean;
  lang: Lang;
  stripeEnabled?: boolean;
}

export default function Paywall({ contentType, contentId, price, title, isLoggedIn, alreadyPurchased, lang, stripeEnabled = false }: PaywallProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [showConfirm, setShowConfirm] = useState(false);

  if (alreadyPurchased) return null;

  const convertedPrice = convertPrice(price, currency);
  const currencySymbol = CURRENCIES[currency].symbol;

  async function handlePurchase() {
    if (!isLoggedIn) {
      router.push("/login?redirect=" + encodeURIComponent(window.location.pathname));
      return;
    }

    setLoading(true);
    setError("");

    try {
      // 1) Try real payment (Stripe Checkout) first
      if (stripeEnabled) {
        const checkoutRes = await fetch("/api/checkout", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ contentType, contentId, currency }),
        });
        const checkoutData = await checkoutRes.json();

        if (checkoutRes.ok && checkoutData.url) {
          window.location.href = checkoutData.url;
          return; // redirecting to Stripe
        }
        if (checkoutRes.ok && checkoutData.alreadyPurchased) {
          router.refresh();
          return;
        }
        // checkoutData.mock === true → Stripe not configured, fall through to demo flow
        if (!checkoutRes.ok && !checkoutData.mock) {
          setError(checkoutData.error || t(lang, "paywall.purchaseFailed"));
          return;
        }
      }

      // 2) Demo/mock purchase flow
      const res = await fetch("/api/purchase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contentType, contentId, price, currency }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || t(lang, "paywall.purchaseFailed"));
        return;
      }

      router.refresh();
    } catch {
      setError(t(lang, "paywall.networkError"));
    } finally {
      setLoading(false);
    }
  }

  if (showConfirm) {
    return (
      <div className="border-classical mx-auto max-w-2xl rounded-sm bg-rice-paper-light p-8" style={{ boxShadow: "var(--shadow-paper-lg)" }}>
        <div className="mb-6 text-center">
          <div className="mb-2 text-3xl" style={{ fontFamily: "var(--font-brush)", color: "var(--color-cinnabar)" }}>
            {t(lang, "paywall.confirmTitle")}
          </div>
          <p className="text-sm text-ink-light">{t(lang, "paywall.confirmDesc")}</p>
        </div>

        <div className="mb-6 space-y-3 rounded-sm bg-rice-paper-dark/20 p-4">
          <div className="flex justify-between text-sm">
            <span className="text-ink-light">{t(lang, "paywall.productName")}</span>
            <span className="font-bold text-ink">{title}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-ink-light">{t(lang, "paywall.productType")}</span>
            <span className="font-bold text-ink">{t(lang, contentType === "COURSE" ? "paywall.courseType" : "paywall.columnType")}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-ink-light">{t(lang, "paywall.paymentCurrency")}</span>
            <span className="font-bold text-ink">{CURRENCIES[currency].code}</span>
          </div>
          <div className="border-t border-gold/20 pt-3 flex justify-between">
            <span className="text-ink-light">{t(lang, "paywall.amountDue")}</span>
            <span className="price-tag text-2xl">{currencySymbol}{convertedPrice.toFixed(2)}</span>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-sm border border-cinnabar/30 bg-cinnabar/5 p-3 text-sm text-cinnabar">
            {error}
          </div>
        )}

        <div className="flex gap-3">
          <button
            onClick={() => setShowConfirm(false)}
            disabled={loading}
            className="btn-outline flex-1 disabled:opacity-50"
          >
            {t(lang, "paywall.back")}
          </button>
          <button
            onClick={handlePurchase}
            disabled={loading}
            className="btn-primary flex-1 disabled:opacity-50"
          >
            {loading ? t(lang, "paywall.payProcessing") : t(lang, "paywall.confirmPay")}
          </button>
        </div>

        <div className="mt-4 flex items-center justify-center gap-4 text-xs text-ink-light/60">
          <span>{t(lang, "paywall.securePayment")}</span>
          <span>✓ {t(lang, "paywall.features.permanent")}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="border-classical mx-auto max-w-2xl rounded-sm bg-rice-paper-light p-8 text-center" style={{ boxShadow: "var(--shadow-paper-lg)" }}>
      <div className="mb-4 text-4xl" style={{ fontFamily: "var(--font-brush)", color: "var(--color-cinnabar)" }}>
        {t(lang, "paywall.title")}
      </div>
      <p className="mb-2 text-ink-light">
        {t(lang, "paywall.buyPrefix")}{title}{t(lang, "paywall.buySuffix")}
        {t(lang, contentType === "COURSE" ? "paywall.buyCourse" : "paywall.buyColumn")}
      </p>

      {/* Currency Selector */}
      <div className="mb-4 flex items-center justify-center gap-2">
        {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
          <button
            key={code}
            onClick={() => setCurrency(code)}
            className={`rounded-sm px-3 py-1 text-xs font-bold transition-colors ${
              currency === code
                ? "bg-cinnabar text-rice-paper-light"
                : "bg-rice-paper-dark/30 text-ink-light hover:bg-rice-paper-dark/50"
            }`}
          >
            {CURRENCIES[code].symbol} {code}
          </button>
        ))}
      </div>

      <div className="my-6">
        <span className="price-tag text-4xl">{currencySymbol}{convertedPrice.toFixed(2)}</span>
        <span className="ml-2 text-sm text-ink-light/60">{t(lang, "paywall.permanent")}</span>
      </div>

      {error && (
        <div className="mb-4 rounded-sm border border-cinnabar/30 bg-cinnabar/5 p-3 text-sm text-cinnabar">
          {error}
        </div>
      )}

      <button
        onClick={() => setShowConfirm(true)}
        disabled={loading}
        className="btn-primary w-full disabled:opacity-50"
      >
        {isLoggedIn ? t(lang, "paywall.buy") : t(lang, "paywall.loginFirst")}
      </button>

      {/* Payment Methods */}
      <div className="mt-4 flex items-center justify-center gap-3 text-xs text-ink-light/50">
        {stripeEnabled ? (
          <>
            <span>{t(lang, "paywall.creditCard")}</span>
            <span>{t(lang, "paywall.applePay")}</span>
            <span>🅖 Google Pay</span>
          </>
        ) : (
          <>
            <span>{t(lang, "paywall.creditCard")}</span>
            <span>{t(lang, "paywall.applePay")}</span>
            <span>{t(lang, "paywall.alipay")}</span>
            <span>{t(lang, "paywall.wechatPay")}</span>
          </>
        )}
      </div>

      <div className="mt-6 flex items-center justify-center gap-6 text-xs text-ink-light/60">
        <span>✓ {t(lang, "paywall.features.permanent")}</span>
        <span>✓ {t(lang, "paywall.features.rewatch")}</span>
        <span>✓ {t(lang, "paywall.features.sync")}</span>
      </div>

      <p className="mt-4 text-xs text-ink-light/40">
        {stripeEnabled ? t(lang, "paywall.stripeNotice") : t(lang, "paywall.mockNotice")}
      </p>
    </div>
  );
}
