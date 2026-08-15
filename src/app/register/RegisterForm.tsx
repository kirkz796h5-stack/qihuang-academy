"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { t } from "@/lib/i18n-shared";
import type { Lang } from "@/lib/i18n-shared";

export default function RegisterForm({ lang = "zh" }: { lang?: Lang }) {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");

    if (password !== confirmPassword) {
      setError(t(lang, "auth.passwordMismatch"));
      setLoading(false);
      return;
    }

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.error || t(lang, "auth.registerFailed"));
        return;
      }

      router.push("/dashboard");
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
        <label className="mb-1.5 block text-sm font-bold text-ink">{t(lang, "auth.name")}</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={t(lang, "auth.namePlaceholder")}
          required
          className="w-full rounded-sm border border-gold/20 bg-rice-paper px-4 py-2.5 text-ink placeholder:text-ink-light/40 focus:border-cinnabar focus:outline-none"
        />
      </div>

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
          minLength={6}
          className="w-full rounded-sm border border-gold/20 bg-rice-paper px-4 py-2.5 text-ink placeholder:text-ink-light/40 focus:border-cinnabar focus:outline-none"
        />
      </div>

      <div>
        <label className="mb-1.5 block text-sm font-bold text-ink">{t(lang, "auth.confirmPassword")}</label>
        <input
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          placeholder={t(lang, "auth.confirmPasswordPlaceholder")}
          required
          className="w-full rounded-sm border border-gold/20 bg-rice-paper px-4 py-2.5 text-ink placeholder:text-ink-light/40 focus:border-cinnabar focus:outline-none"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        className="btn-primary w-full disabled:opacity-50"
      >
        {loading ? t(lang, "auth.registering") : t(lang, "auth.registerButton")}
      </button>
    </form>
  );
}
