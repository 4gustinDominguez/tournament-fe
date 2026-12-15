import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import PwaInstallButton from "@/components/PwaInstallButton";

const originalMatchMedia = window.matchMedia;
const originalUserAgent = navigator.userAgent;

function mockStandalone(standalone: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: standalone && query === "(display-mode: standalone)",
      media: query,
      onchange: null,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      addListener: vi.fn(),
      removeListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

function createInstallPromptEvent(userChoice: "accepted" | "dismissed") {
  const event = new Event("beforeinstallprompt", { cancelable: true });
  const prompt = vi.fn().mockResolvedValue(undefined);

  Object.defineProperty(event, "prompt", { value: prompt });
  Object.defineProperty(event, "userChoice", {
    value: Promise.resolve({ outcome: userChoice, platform: "web" }),
  });

  return { event, prompt };
}

beforeEach(() => {
  mockStandalone(false);
  Object.defineProperty(navigator, "userAgent", {
    configurable: true,
    value: "Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/130.0 Mobile",
  });
});

afterEach(() => {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    value: originalMatchMedia,
  });
  Object.defineProperty(navigator, "userAgent", {
    configurable: true,
    value: originalUserAgent,
  });
});

describe("PwaInstallButton", () => {
  it("installs the app through the browser prompt", async () => {
    const user = userEvent.setup();
    const { event, prompt } = createInstallPromptEvent("accepted");
    render(<PwaInstallButton />);

    expect(screen.queryByRole("button", { name: "Pwa.install" })).not.toBeInTheDocument();

    act(() => {
      window.dispatchEvent(event);
    });

    await user.click(await screen.findByRole("button", { name: "Pwa.install" }));

    expect(prompt).toHaveBeenCalled();
    await waitFor(() => {
      expect(screen.queryByRole("button", { name: "Pwa.install" })).not.toBeInTheDocument();
    });
  });

  it("explains how to install on iPhone and iPad", async () => {
    const user = userEvent.setup();
    Object.defineProperty(navigator, "userAgent", {
      configurable: true,
      value: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)",
    });
    render(<PwaInstallButton />);

    await user.click(await screen.findByRole("button", { name: "Pwa.install" }));

    expect(screen.getByRole("dialog", { name: "Pwa.install" })).toHaveTextContent(
      "Pwa.iosInstructions",
    );
  });

  it("stays hidden when the app is already running standalone", () => {
    mockStandalone(true);
    render(<PwaInstallButton />);

    expect(screen.queryByRole("button", { name: "Pwa.install" })).not.toBeInTheDocument();
  });
});
