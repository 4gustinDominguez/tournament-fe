import { API_BASE_URL } from "@/config/api";

export type PushEnableResult = "enabled" | "denied" | "unsupported" | "unavailable";

interface PushConfig {
  enabled: boolean;
  publicKey?: string;
}

function urlBase64ToUint8Array(base64: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const normalized = (base64 + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(normalized);
  const bytes = new Uint8Array(new ArrayBuffer(raw.length));

  for (let index = 0; index < raw.length; index++) {
    bytes[index] = raw.charCodeAt(index);
  }

  return bytes;
}

function authHeaders(token: string): HeadersInit {
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export function isPushSupported(): boolean {
  return (
    typeof window !== "undefined" &&
    "serviceWorker" in navigator &&
    "PushManager" in window &&
    "Notification" in window
  );
}

export async function getCurrentPushSubscription(): Promise<PushSubscription | null> {
  if (!isPushSupported()) {
    return null;
  }

  const registration = await navigator.serviceWorker.getRegistration();
  if (!registration) {
    return null;
  }

  return registration.pushManager.getSubscription();
}

export async function enablePushNotifications(locale: string): Promise<PushEnableResult> {
  if (!isPushSupported()) {
    return "unsupported";
  }

  const token = localStorage.getItem("auth_token");
  if (!token) {
    throw new Error("Not authenticated");
  }

  const permission = await Notification.requestPermission();
  if (permission !== "granted") {
    return "denied";
  }

  const configResponse = await fetch(`${API_BASE_URL}/notifications/config`);
  const config = (await configResponse.json()) as PushConfig;
  if (!config.enabled || !config.publicKey) {
    return "unavailable";
  }

  const registration = await navigator.serviceWorker.ready;
  const subscription =
    (await registration.pushManager.getSubscription()) ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(config.publicKey),
    }));

  const keys = subscription.toJSON().keys;
  if (!keys?.p256dh || !keys.auth) {
    throw new Error("Invalid push subscription");
  }

  const response = await fetch(`${API_BASE_URL}/notifications/subscriptions`, {
    method: "POST",
    headers: authHeaders(token),
    body: JSON.stringify({ endpoint: subscription.endpoint, keys, locale }),
  });
  if (!response.ok) {
    throw new Error("Failed to save push subscription");
  }

  return "enabled";
}

export async function disablePushNotifications(): Promise<void> {
  const token = localStorage.getItem("auth_token");
  const subscription = await getCurrentPushSubscription();
  if (!subscription) {
    return;
  }

  if (token) {
    await fetch(`${API_BASE_URL}/notifications/subscriptions`, {
      method: "DELETE",
      headers: authHeaders(token),
      body: JSON.stringify({ endpoint: subscription.endpoint }),
    });
  }

  await subscription.unsubscribe();
}
