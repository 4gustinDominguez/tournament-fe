import { describe, expect, it } from "vitest";

import manifest from "@/app/manifest";

describe("PWA manifest", () => {
  it("opens the referee panel as a standalone app", () => {
    const config = manifest();

    expect(config.name).toBe("GTM Árbitros");
    expect(config.short_name).toBe("GTM Árbitros");
    expect(config.start_url).toBe("/manage/referee");
    expect(config.scope).toBe("/");
    expect(config.display).toBe("standalone");
    expect(config.theme_color).toBe("#11603A");
  });

  it("provides standard and maskable icons", () => {
    const icons = manifest().icons ?? [];

    expect(icons).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ src: "/icons/icon-192.png", sizes: "192x192" }),
        expect.objectContaining({ src: "/icons/icon-512.png", sizes: "512x512" }),
        expect.objectContaining({
          src: "/icons/icon-maskable-512.png",
          sizes: "512x512",
          purpose: "maskable",
        }),
      ]),
    );
  });
});
