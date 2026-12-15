"use client";

import { RefreshCw, WifiOff } from "lucide-react";
import { useTranslations } from "next-intl";

export default function OfflinePage() {
  const t = useTranslations("Pwa");

  return (
    <main className="grid min-h-[100dvh] place-items-center bg-night-900 px-6 py-12 text-white">
      <div className="max-w-md space-y-6 text-center">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl border border-white/10 bg-white/5 text-amber-300 shadow-elevated">
          <WifiOff className="h-9 w-9" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <p className="eyebrow text-xs text-brand-300">{t("offlineEyebrow")}</p>
          <h1 className="display-title text-4xl font-black tracking-tight">
            {t("offlineTitle")}
          </h1>
        </div>

        <p className="text-base leading-relaxed text-night-200">
          {t("offlineDescription")}
        </p>

        <button
          type="button"
          onClick={() => window.location.reload()}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-brand-500 px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-brand-400 focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-night-900"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          {t("retry")}
        </button>

        <p className="text-sm leading-relaxed text-night-300">{t("offlineHint")}</p>
      </div>
    </main>
  );
}
