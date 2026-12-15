import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import PwaOfflineBanner from "@/components/PwaOfflineBanner";

function setOnline(online: boolean) {
  Object.defineProperty(navigator, "onLine", {
    configurable: true,
    value: online,
  });
}

beforeEach(() => {
  setOnline(true);
});

afterEach(() => {
  setOnline(true);
});

describe("PwaOfflineBanner", () => {
  it("stays hidden while the device is online", () => {
    render(<PwaOfflineBanner />);

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });

  it("shows a clear warning while offline", () => {
    render(<PwaOfflineBanner />);

    act(() => {
      setOnline(false);
      window.dispatchEvent(new Event("offline"));
    });

    expect(screen.getByRole("status")).toHaveTextContent("Pwa.offlineBanner");
  });

  it("hides the warning after connectivity returns", () => {
    setOnline(false);
    render(<PwaOfflineBanner />);

    expect(screen.getByRole("status")).toBeInTheDocument();

    act(() => {
      setOnline(true);
      window.dispatchEvent(new Event("online"));
    });

    expect(screen.queryByRole("status")).not.toBeInTheDocument();
  });
});
