import { expect, test } from "@playwright/test";

test("referee PWA is installable and serves the offline fallback", async ({
  page,
  context,
}) => {
  await page.goto("/login", { waitUntil: "domcontentloaded" });

  await expect(page.locator('link[rel="manifest"]')).toHaveAttribute(
    "href",
    "/manifest.webmanifest",
  );
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
    "content",
    "#11603A",
  );

  const manifestResponse = await page.request.get("/manifest.webmanifest");
  expect(manifestResponse.ok()).toBeTruthy();
  const manifest = await manifestResponse.json();
  expect(manifest.start_url).toBe("/manage/referee");
  expect(manifest.display).toBe("standalone");
  expect(manifest.icons).toEqual(
    expect.arrayContaining([
      expect.objectContaining({ src: "/icons/icon-192.png", sizes: "192x192" }),
      expect.objectContaining({ src: "/icons/icon-512.png", sizes: "512x512" }),
      expect.objectContaining({
        src: "/icons/icon-maskable-512.png",
        purpose: "maskable",
      }),
    ]),
  );

  await page.waitForFunction(async () => {
    await navigator.serviceWorker.ready;
    return Boolean(navigator.serviceWorker.controller);
  });

  await context.setOffline(true);
  await page.goto("/manage/referee", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("heading", { name: "No hay conexión" }),
  ).toBeVisible();
});
