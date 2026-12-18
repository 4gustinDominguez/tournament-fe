"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import {
  disablePushNotifications,
  enablePushNotifications,
  getCurrentPushSubscription,
  isPushSupported,
  PushEnableResult,
} from "@/lib/push-notifications";

type CardStatus = "loading" | "unsupported" | "disabled" | "enabled" | "denied" | "unavailable" | "error";

export function PushNotificationsCard() {
  const t = useTranslations("Push");
  const locale = useLocale();
  const [status, setStatus] = useState<CardStatus>("loading");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function loadStatus() {
      if (!isPushSupported()) {
        if (!cancelled) setStatus("unsupported");
        return;
      }

      const subscription = await getCurrentPushSubscription();
      if (cancelled) return;

      if (Notification.permission === "denied") {
        setStatus("denied");
        return;
      }

      setStatus(subscription && Notification.permission === "granted" ? "enabled" : "disabled");
    }

    loadStatus().catch(() => {
      if (!cancelled) setStatus("error");
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const applyResult = (result: PushEnableResult) => {
    const statusByResult: Record<PushEnableResult, CardStatus> = {
      enabled: "enabled",
      denied: "denied",
      unsupported: "unsupported",
      unavailable: "unavailable",
    };
    setStatus(statusByResult[result]);
  };

  const handleEnable = async () => {
    setBusy(true);
    try {
      applyResult(await enablePushNotifications(locale));
    } catch {
      setStatus("error");
    } finally {
      setBusy(false);
    }
  };

  const handleDisable = async () => {
    setBusy(true);
    try {
      await disablePushNotifications();
      setStatus("disabled");
    } catch {
      setStatus("error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="bg-white p-4 sm:p-6 rounded-xl border border-border shadow-card">
      <h2 className="font-display text-xl font-bold text-foreground mb-1">{t("title")}</h2>
      <p className="text-muted-foreground text-sm mb-4">{t("description")}</p>

      {status === "enabled" && (
        <div className="flex flex-wrap items-center gap-4">
          <p className="text-sm text-status-success">{t("enabled")}</p>
          <Button variant="outline" size="sm" className="min-h-11" onClick={handleDisable} disabled={busy}>
            {t("disable")}
          </Button>
        </div>
      )}
      {status === "disabled" && (
        <Button className="min-h-11" onClick={handleEnable} disabled={busy}>
          {t("enable")}
        </Button>
      )}
      {status === "unsupported" && <p className="text-sm text-muted-foreground">{t("unsupported")}</p>}
      {status === "denied" && <p className="text-sm text-status-danger">{t("denied")}</p>}
      {status === "unavailable" && <p className="text-sm text-muted-foreground">{t("unavailable")}</p>}
      {status === "error" && <p className="text-sm text-status-danger">{t("error")}</p>}
    </div>
  );
}
