"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { t } from "@/lib/i18n-shared";
import type { Lang } from "@/lib/i18n-shared";

export default function LoginForm({ redirect, lang = "zh" }: { redirect?: string; lang?: Lang }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || t(lang, "auth.loginFailed"));
        return;
      }

      router.push(redirect || "/dashboard");
      router.refresh();
    } catch {
      setError(t(lang, "auth.networkError"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <div className="rounded-sm border border-cinnabar/30 bg-cinnabar/5 p-3 text-sm text-cinnabar">
          {error}
        </div>
      )}

      <div>
        <label className="mb-1.5 block text-sm font-bold text-ink">{t(lang, "auth.email")}</label>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your@email.com"
          required
          className="w-full rounded-sm border border-gold/20 bg-rice-paper px-4 py-2.5 text-ink placeholder:text-ink-light/40 focus:border-cinnabar focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-bold text-ink">{t(lang, "auth.password")}</label>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder={t(lang, "auth.passwordPlaceholder")}
          required
          className="w-full rounded-sm border border-gold/20 bg-rice-paper px-4 py-2.5 text-ink placeholder:text-ink-light/40 focus:border-cinnabar focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full disabled:opacity-50"
      >
        {loading ? t(lang, "auth.loggingIn") : t(lang, "auth.loginButton")}
      </button>

      <div className="rounded-sm bg-rice-paper-dark/20 p-3 text-center text-sm text-ink-light">
        <p className="font-bold text-ink">{t(lang, "auth.demoAccount")}</p>
        <p className="mt-1">{t(lang, "auth.demoAdmin")}: admin@qihuang.academy / admin123</p>
        <p>{t(lang, "auth.demoUser")}: demo@qihuang.academy / demo123</p>
      </div>
    </form>
  );
}
