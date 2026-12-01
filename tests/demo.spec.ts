import { test, expect } from "@playwright/test";

const NOTION_PATTERN = /(^|\.)notion\.(so|site|com)$/i;

test("demo mode loads fake data with no Notion requests", async ({ page }) => {
  const pageErrors: string[] = [];
  const notionRequests: string[] = [];

  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("request", (request) => {
    try {
      if (NOTION_PATTERN.test(new URL(request.url()).hostname)) {
        notionRequests.push(request.url());
      }
    } catch {}
  });
  await page.route(/(^|\.)notion\.(so|site|com)/i, (route) => {
    notionRequests.push(route.request().url());
    return route.abort();
  });

  await page.addInitScript(() => {
    try {
      localStorage.removeItem("kc-demo-state-v1");
      localStorage.removeItem("kc-public-config");
      localStorage.setItem("kc-news-seen", "999");
      localStorage.setItem("kc-lang", "it");
    } catch {}
  });

  await page.goto("/?demo=1&reset=1");

  await expect(page.locator("#app")).toBeVisible();
  await expect(page.locator("#auth-screen")).toBeHidden();
  await expect(page.locator("#public-setup")).toBeHidden();
  await expect(page.locator("#main-view")).toBeVisible();

  const claimRow = page
    .locator("#table-area tbody tr")
    .filter({ hasText: "GHP6 Photobook" })
    .first();
  await expect(claimRow).toBeVisible();

  await claimRow.click();
  await expect(page.locator("#modal")).toBeVisible();
  await expect(page.locator("#modal")).toContainText("GHP6 Photobook");
  await page.click("#modal-close");
  await expect(page.locator("#modal")).toBeHidden();

  await page.click("#btn-new");
  const claimMenuItem = page.locator('#new-menu [data-new="claim"]');
  if (await claimMenuItem.isVisible()) await claimMenuItem.click();
  await expect(page.locator("#modal")).toBeVisible();
  await page.fill('.field[data-key="name"] input', "Demo Test Claim");
  await page.selectOption('.field[data-key="category"] select', "Album");
  await page.click("#btn-save");
  await expect(page.locator("#modal")).toBeHidden();
  await expect(
    page.locator("#table-area tbody tr").filter({ hasText: "Demo Test Claim" }),
  ).toBeVisible();

  await page.click('#main-tabs [data-workspace="collection"]');
  await expect(page.locator("#collection-view")).toBeVisible();
  await expect(page.locator("#collection-grid .collection-card").first()).toBeVisible();
  const albumSources = await page
    .locator("#collection-grid .collection-card img")
    .evaluateAll((images) => images.map((image) => image.getAttribute("src")));
  expect(albumSources).toHaveLength(6);
  expect(new Set(albumSources).size).toBe(albumSources.length);
  const albumCard = page
    .locator("#collection-grid .collection-card")
    .filter({ hasText: "GHP6 Photobook" })
    .first();
  await expect(albumCard).toBeVisible();
  await albumCard.locator(".claim-card-title").click();
  await expect(page.locator("#collection-modal")).toBeVisible();
  await page.click("#collection-modal-close");
  await expect(page.locator("#collection-modal")).toBeHidden();

  await page.click("#btn-settings");
  await page.click('#settings-page-tabs [data-settings-tab="catalogs"]');
  await expect(page.locator("#catalogs-view")).toBeVisible();
  await expect(page.locator("#catalog-table-area .catalog-table")).toBeVisible();
  await expect(page.locator("#catalog-table-area tbody tr").filter({ hasText: "ATEEZ" })).toBeVisible();

  await page.click('.catalog-tabs .stab[data-tab="goms"]');
  await page.click("#btn-catalog-add");
  await page.fill("#cat-handle", "demo_gom_test");
  await page.click("#catalog-save");
  await expect(page.locator("#catalog-modal")).toBeHidden();
  await expect(
    page.locator("#catalog-table-area tbody tr").filter({ hasText: "demo_gom_test" }),
  ).toBeVisible();

  expect(notionRequests).toEqual([]);
  expect(pageErrors).toEqual([]);
});

test("demo mode keeps demo data local and profile marked as Demo", async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.removeItem("kc-demo-state-v1");
      localStorage.setItem("kc-news-seen", "999");
    } catch {}
  });

  await page.goto("/?demo=1&reset=1");
  await expect(page.locator("#main-view")).toBeVisible();

  const stored = await page.evaluate(() => {
    const demo = localStorage.getItem("kc-demo-state-v1");
    const publicConfig = localStorage.getItem("kc-public-config");
    return { demo: Boolean(demo), publicConfig };
  });
  expect(stored.demo).toBeTruthy();
  expect(stored.publicConfig).toBeNull();

  const profileName = await page.evaluate(() => window.KCDemo?.getProfileName());
  expect(profileName).toBe("Demo");
});

test("template editor loads default backgrounds under CSP", async ({ page }) => {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  await page.addInitScript(() => {
    try {
      localStorage.removeItem("kc-demo-state-v1");
      localStorage.setItem("kc-news-seen", "999");
    } catch {}
  });

  await page.goto("/?demo=1&reset=1");
  await expect(page.locator("#main-view")).toBeVisible();

  const csp = await page
    .locator('meta[http-equiv="Content-Security-Policy"]')
    .getAttribute("content");
  expect(csp).toContain("img-src 'self' data: blob: https:");
  expect(csp).toContain("script-src 'self'");

  await page.click('#main-tabs [data-workspace="collection"]');
  await expect(page.locator("#collection-view")).toBeVisible();
  await page.click('.collection-tabs .stab[data-collection-tab="photocards"]');
  await page.click("#btn-collection-select");

  const cards = page.locator("#collection-grid .collection-card--photocard");
  await expect(cards.first()).toBeVisible();
  const photocardSources = await page
    .locator("#collection-grid .collection-card--photocard img")
    .evaluateAll((images) => images.map((image) => image.getAttribute("src")));
  expect(photocardSources).toHaveLength(8);
  expect(new Set(photocardSources).size).toBe(photocardSources.length);
  await cards.nth(0).locator(".claim-card-title").click();
  await cards.nth(1).locator(".claim-card-title").click();
  await expect(page.locator("#collection-select-count")).toContainText("2");

  await page.click("#btn-collection-create-template");
  await expect(page.locator("#tpl-editor")).toBeVisible();
  await expect(page.locator("#tpl-stage canvas").first()).toBeVisible();
  await expect(page.locator("#tpl-loading")).toBeHidden({ timeout: 60_000 });

  const preset = page.locator(".tpl-bg-preset").first();
  await expect(preset).toBeVisible();
  const imageLoaded = await preset
    .locator("img")
    .evaluate((img) => img.complete && img.naturalWidth > 0);
  expect(imageLoaded).toBe(true);

  await preset.click();
  await expect(page.locator("#tpl-bg-fit-field")).toBeVisible();

  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});
