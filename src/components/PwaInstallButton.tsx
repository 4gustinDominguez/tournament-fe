"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { Download } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

type StandaloneNavigator = Navigator & { standalone?: boolean };

function subscribeToDisplayMode(onChange: () => void) {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return () => {};
  }

  const mediaQuery = window.matchMedia("(display-mode: standalone)");
  mediaQuery.addEventListener?.("change", onChange);

  return () => mediaQuery.removeEventListener?.("change", onChange);
}

function getStandaloneSnapshot() {
  if (typeof window === "undefined") {
    return false;
  }

  const standaloneMedia =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(display-mode: standalone)").matches;

  return standaloneMedia || (navigator as StandaloneNavigator).standalone === true;
}

function getServerSnapshot() {
  return false;
}

function subscribeToIos() {
  return () => {};
}

function getIosSnapshot() {
  if (typeof navigator === "undefined") {
    return false;
  }

  const iOSUserAgent = /iphone|ipad|ipod/i.test(navigator.userAgent);
  const iPadDesktopUserAgent =
    navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;

  return iOSUserAgent || iPadDesktopUserAgent;
}

export default function PwaInstallButton() {
  const t = useTranslations("Pwa");
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showIosHelp, setShowIosHelp] = useState(false);
  const [installed, setInstalled] = useState(false);
  const isStandalone = useSyncExternalStore(
    subscribeToDisplayMode,
    getStandaloneSnapshot,
    getServerSnapshot,
  );
  const isIos = useSyncExternalStore(subscribeToIos, getIosSnapshot, getServerSnapshot);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };
    const handleAppInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setShowIosHelp(false);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, []);

  if (isStandalone || installed || (!deferredPrompt && !isIos)) {
    return null;
  }

  const handleInstall = async () => {
    if (!deferredPrompt) {
      setShowIosHelp((visible) => !visible);
      return;
    }

    await deferredPrompt.prompt();
    const choice = await deferredPrompt.userChoice;
    if (choice.outcome === "accepted") {
      setInstalled(true);
    }
    setDeferredPrompt(null);
  };

  return (
    <div className="relative shrink-0">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleInstall}
        aria-label={t("install")}
        aria-expanded={!deferredPrompt && showIosHelp ? true : undefined}
        className="min-h-11 min-w-11 gap-2 rounded-lg border-brand-200 bg-white px-3 text-brand-700 hover:bg-brand-50 hover:text-brand-800"
      >
        <Download className="h-4 w-4" aria-hidden="true" />
        <span className="hidden sm:inline">{t("install")}</span>
      </Button>

      {showIosHelp && !deferredPrompt && (
        <div
          role="dialog"
          aria-label={t("install")}
          className="absolute right-0 top-full z-50 mt-2 w-72 rounded-xl border border-border bg-white p-4 text-left shadow-elevated"
        >
          <p className="text-sm leading-relaxed text-foreground">
            {t("iosInstructions")}
          </p>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setShowIosHelp(false)}
            className="mt-2 px-0 text-brand-700 hover:bg-transparent hover:text-brand-800"
          >
            {t("close")}
          </Button>
        </div>
      )}
    </div>
  );
}
