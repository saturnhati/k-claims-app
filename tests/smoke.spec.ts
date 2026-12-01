import { test, expect, request as playwrightRequest, type APIRequestContext, type Page } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const BASE_URL = "http://localhost:3100";
const SUFFIX = Date.now().toString(36);
const GROUP = `ZZTEST ${SUFFIX}`;
const RELEASE = `CB ${SUFFIX}`;
const EXTRA_RELEASE = `CB2 ${SUFFIX}`;
const GOM = `zz_test_gom_${SUFFIX}`;
const CLAIM = `ZZ Test Claim ${SUFFIX}`;
const MEMBER = "Member A";

function appPassword(): string {
  if (process.env.APP_PASSWORD) return process.env.APP_PASSWORD;
  const content = fs.readFileSync(path.join(process.cwd(), ".env.test"), "utf8");
  return content.match(/APP_PASSWORD="?([^"\n]+)"?/)?.[1] || "";
}

let api: APIRequestContext;
let cookieHeader = "";

async function openNew(page: Page, kind: "claim" | "album" | "photocard") {
  await page.click("#btn-new");
  const item = page.locator(`#new-menu [data-new="${kind}"]`);
  if (await item.isVisible()) await item.click();
}

async function openClaimsView(page: Page, view: "dashboard" | "stats" | "trash") {
  if (!(await page.locator("#main-tabs").isVisible()) && (await page.locator("#btn-back").isVisible())) {
    await page.click("#btn-back");
  }
  await page.click('#main-tabs [data-workspace="claims"]');
  await page.click(`#claims-subtabs [data-view="${view}"]`);
}

async function openSettingsTab(page: Page, tab: "profile" | "catalogs") {
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.click("#btn-settings");
  await page.click(`#settings-page-tabs [data-settings-tab="${tab}"]`);
}

async function apiCall(method: string, url: string, data?: unknown) {
  return api.fetch(url, {
    method,
    data,
    headers: cookieHeader ? { cookie: cookieHeader } : undefined,
  });
}

async function loginApi(): Promise<void> {
  const response = await api.post("/api/auth/login", {
    data: { password: appPassword() },
  });
  expect(response.ok()).toBeTruthy();
  cookieHeader = response
    .headersArray()
    .filter((header) => header.name.toLowerCase() === "set-cookie")
    .map((header) => header.value.split(";")[0])
    .join("; ");
}

async function cleanup(): Promise<void> {
  try {
    const claimsResponse = await apiCall("GET", "/api/claims?includeTrash=1");
    if (claimsResponse.ok()) {
      const claims = (await claimsResponse.json()).claims || [];
      for (const claim of claims) {
        if (String(claim.name || "").startsWith(`ZZ Test Claim ${SUFFIX}`)) {
          await apiCall("DELETE", `/api/claims/${claim.id}/permanent`);
        }
      }
    }

    const photocardsResponse = await apiCall("GET", "/api/photocards");
    if (photocardsResponse.ok()) {
      const photocards = (await photocardsResponse.json()).photocards || [];
      for (const photocard of photocards) {
        if (String(photocard.name || "").startsWith("ZZCOL") && String(photocard.name || "").includes(SUFFIX)) {
          await apiCall("DELETE", `/api/photocards/${photocard.id}`);
        }
      }
    }

    const albumsResponse = await apiCall("GET", "/api/albums");
    if (albumsResponse.ok()) {
      const albums = (await albumsResponse.json()).albums || [];
      for (const album of albums) {
        if (String(album.name || "").startsWith("ZZCOL") && String(album.name || "").includes(SUFFIX)) {
          await apiCall("DELETE", `/api/albums/${album.id}`);
        }
      }
    }

    const catalogsResponse = await apiCall("GET", "/api/catalogs");
    if (!catalogsResponse.ok()) return;
    const catalogs = await catalogsResponse.json();

    for (const release of catalogs.releases || []) {
      if (String(release.group || "") === GROUP) {
        await apiCall("DELETE", `/api/releases/${release.id}`);
      }
    }
    for (const group of catalogs.groups || []) {
      if (String(group.name || "") === GROUP) {
        await apiCall("DELETE", `/api/groups/${group.id}`);
      }
    }
    for (const gom of catalogs.goms || []) {
      if (String(gom.handle || "") === GOM) {
        await apiCall("DELETE", `/api/goms/${gom.id}`);
      }
    }
  } catch {
    // pulizia best-effort
  }
}

test.beforeAll(async () => {
  api = await playwrightRequest.newContext({ baseURL: BASE_URL });
  await loginApi();
});

test.afterAll(async () => {
  await cleanup();
  await api.dispose();
});

test("full flow: catalogs, claim CRUD, trash, stats, backup", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    try {
      localStorage.setItem("kc-news-seen", "999");
    } catch {}
  });

  await page.goto("/");
  await expect(page.locator("#auth-screen")).toBeVisible();
  await page.fill("#auth-password", appPassword());
  await page.click("#auth-submit");
  await expect(page.locator("#app")).toBeVisible();
  await expect(page.locator("#main-view")).toBeVisible();

  // Cataloghi: crea gruppo, release e GOM
  await openSettingsTab(page, "catalogs");
  await expect(page.locator("#catalogs-view")).toBeVisible();
  await expect(page.locator("#catalog-table-area .catalog-table")).toBeVisible({ timeout: 60_000 });

  await page.click("#btn-catalog-add");
  await expect(page.locator("#catalog-modal")).toBeVisible();
  await page.fill("#cat-name", GROUP);
  await page.fill("#cat-members", `${MEMBER}, Member B`);
  await page.fill("#cat-comebacks", RELEASE);
  await page.click("#catalog-save");
  await expect(page.locator("#catalog-modal")).toBeHidden({ timeout: 60_000 });
  await expect(page.locator("#catalog-table-area tbody tr").filter({ hasText: GROUP })).toBeVisible({ timeout: 60_000 });

  await page.click('.catalog-tabs .stab[data-tab="releases"]');
  await page.click("#btn-catalog-add");
  await expect(page.locator("#catalog-modal")).toBeVisible();
  await page.selectOption("#cat-group", GROUP);
  await page.fill("#cat-name", EXTRA_RELEASE);
  await page.fill("#cat-date", "2026-01-15");
  await page.click("#catalog-save");
  await expect(page.locator("#catalog-modal")).toBeHidden({ timeout: 60_000 });
  await expect(page.locator("#catalog-table-area tbody tr").filter({ hasText: EXTRA_RELEASE })).toBeVisible({ timeout: 60_000 });

  await page.click('.catalog-tabs .stab[data-tab="goms"]');
  await page.click("#btn-catalog-add");
  await expect(page.locator("#catalog-modal")).toBeVisible();
  await page.fill("#cat-handle", GOM);
  await page.fill("#cat-notes", "test gom");
  await page.click("#catalog-save");
  await expect(page.locator("#catalog-modal")).toBeHidden({ timeout: 60_000 });
  await expect(page.locator("#catalog-table-area tbody tr").filter({ hasText: GOM })).toBeVisible({ timeout: 60_000 });

  // Modifica GOM via modale
  const gomCatalogRow = page.locator("#catalog-table-area tbody tr").filter({ hasText: GOM });
  await gomCatalogRow.locator("td").first().click();
  await expect(page.locator("#catalog-modal")).toBeVisible();
  await page.fill("#cat-notes", "test gom edited");
  await page.click("#catalog-save");
  await expect(page.locator("#catalog-modal")).toBeHidden({ timeout: 60_000 });
  await expect(page.locator("#catalog-table-area tbody tr").filter({ hasText: GOM })).toContainText("test gom edited", { timeout: 60_000 });

  // Ricerca e ordinamento
  await page.fill("#catalog-search", GOM);
  await expect(page.locator("#catalog-table-area tbody tr")).toHaveCount(1);
  await page.fill("#catalog-search", "");
  await page.click('#catalog-table-area th[data-key="handle"]');
  await expect(page.locator('#catalog-table-area th[data-key="handle"]')).toContainText("▲");

  // Crea claim
  await openClaimsView(page, "dashboard");
  await openNew(page, "claim");
  await expect(page.locator("#modal")).toBeVisible();
  await expect(page.locator("#form-fields .form-section")).toHaveCount(5);
  await page.fill('.field[data-key="name"] input', CLAIM);
  await page.selectOption('.field[data-key="category"] select', "Album");
  await page.selectOption('.field[data-key="group"] select', GROUP);
  await page.click("#add-member-detail");
  await page.click("#add-member-detail");
  const memberRows = page.locator("#member-detail-rows .member-detail-row");
  await memberRows.nth(0).locator(".member-detail-member").selectOption(MEMBER);
  await memberRows.nth(0).locator(".member-detail-qty").fill("2");
  await memberRows.nth(0).locator(".member-detail-note").fill("per me");
  await memberRows.nth(1).locator(".member-detail-member").selectOption("Member B");
  await memberRows.nth(1).locator(".member-detail-qty").fill("3");
  await memberRows.nth(1).locator(".member-detail-note").fill("per Giulia · 8 €");
  await page.selectOption('.field[data-key="comeback"] select', RELEASE);
  await page.fill('.field[data-key="gom"] .gom-combobox-input', GOM);
  await page.selectOption('.field[data-key="status"] select', "Claimed & Waiting");
  await page.fill('.field[data-key="init"] [data-pay="amount"]', "12.34");
  await page.fill('.field[data-key="init"] [data-pay="date"]', "2026-01-15");
  await page.fill('.field[data-key="notes"] textarea', "test notes");
  await page.click("#btn-save");
  await expect(page.locator("#modal")).toBeHidden({ timeout: 60_000 });
  const claimRow = page.locator("#table-area tbody tr").filter({ hasText: CLAIM });
  await expect(claimRow).toBeVisible({ timeout: 60_000 });
  await expect(claimRow).toContainText("Member A ×2");
  await expect(claimRow).toContainText("Member B ×3");

  // Quick edit
  await claimRow.click();
  await expect(page.locator("#modal")).toBeVisible();
  await expect(page.locator("#modal")).toContainText("per Giulia · 8 €");
  await page.selectOption('#modal [data-key="status"]', "Received");
  await page.fill('#modal [data-key="notes"]', "edited notes");
  await page.click("#btn-save");
  await expect(page.locator("#modal")).toBeHidden({ timeout: 60_000 });
  await expect(page.locator("#table-area tbody tr").filter({ hasText: CLAIM })).toContainText("Received", { timeout: 60_000 });

  // Stats + drilldown
  await openClaimsView(page, "stats");
  await expect(page.locator("#stats-view")).toBeVisible();
  await expect(page.locator('#year-tabs .year-tab[data-year="2026"]')).toBeVisible({ timeout: 60_000 });
  await page.click('#year-tabs .year-tab[data-year="2026"]');
  await page.selectOption("#stats-month", "01");
  await expect(page.locator("#stats-compare")).not.toBeEmpty();
  await expect(page.locator("#summary .card").first()).toBeVisible();

  const gomRow = page.locator("#gom-list .list-row.clickable").filter({ hasText: GOM });
  await expect(gomRow).toBeVisible();
  await gomRow.click();
  await expect(page.locator("#main-view")).toBeVisible();
  await expect(page.locator("#period-chip")).toBeVisible();
  await expect(page.locator("#table-area tbody tr").filter({ hasText: CLAIM })).toBeVisible();

  await page.click("#btn-filters");
  await page.click("#btn-reset-filters");
  await expect(page.locator("#period-chip")).toBeHidden();
  await expect(page.locator("#filter-panel")).toBeHidden();

  // Supporto: testo su desktop, form su mobile
  await page.click("#btn-settings");
  await expect(page.locator("#profile-view")).toBeVisible();
  await expect(page.locator("#settings-support")).toBeVisible();
  await expect(page.locator("#settings-support .support-desktop")).toBeVisible();
  await expect(page.locator("#settings-support .support-desktop")).toContainText("[KClaims] - Bug");
  await expect(page.locator("#settings-support .support-mobile")).toBeHidden();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(page.locator("#settings-support .support-mobile")).toBeVisible();
  await expect(page.locator("#settings-support .support-desktop")).toBeHidden();
  await page.click("#support-send");
  await expect(page.locator(".toast.toast-error").last()).toContainText(/message|messaggio/i, { timeout: 5_000 });
  await page.setViewportSize({ width: 1280, height: 720 });

  // Backup completo
  const downloadPromise = page.waitForEvent("download");
  await page.click("#btn-backup-download");
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe("k-claims-backup.json");

  const backupPath = await download.path();
  const backup = JSON.parse(fs.readFileSync(backupPath, "utf8"));
  const restoreResponse = await apiCall("POST", "/api/backup/restore", { backup });
  expect(restoreResponse.ok()).toBeTruthy();
  const restored = await restoreResponse.json();
  expect(restored.restored.claims).toBe(0);

  // Cestino: elimina, ripristina, elimina definitivamente
  await openClaimsView(page, "dashboard");
  await page.locator("#table-area tbody tr").filter({ hasText: CLAIM }).click();
  await page.click("#btn-delete");
  await page.locator('.confirm-overlay [data-act="ok"]').click();
  await expect(page.locator("#modal")).toBeHidden({ timeout: 60_000 });

  await openClaimsView(page, "trash");
  await expect(page.locator("#trash-view")).toBeVisible();
  const trashRow = page.locator("#trash-area tbody tr").filter({ hasText: CLAIM });
  await expect(trashRow).toBeVisible({ timeout: 60_000 });
  await trashRow.locator('[data-act="restore"]').click();

  await openClaimsView(page, "dashboard");
  await expect(page.locator("#table-area tbody tr").filter({ hasText: CLAIM })).toBeVisible({ timeout: 60_000 });
  await page.locator("#table-area tbody tr").filter({ hasText: CLAIM }).click();
  await page.click("#btn-delete");
  await page.locator('.confirm-overlay [data-act="ok"]').click();

  await openClaimsView(page, "trash");
  const trashRow2 = page.locator("#trash-area tbody tr").filter({ hasText: CLAIM });
  await expect(trashRow2).toBeVisible({ timeout: 60_000 });
  await trashRow2.locator('[data-act="perm"]').click();
  await page.locator('.confirm-overlay [data-act="ok"]').click();
  await expect(page.locator("#trash-area tbody tr").filter({ hasText: CLAIM })).toHaveCount(0, { timeout: 60_000 });

  // Elimina GOM via modale
  await openSettingsTab(page, "catalogs");
  await page.click('.catalog-tabs .stab[data-tab="goms"]');
  await page.locator("#catalog-table-area tbody tr").filter({ hasText: GOM }).locator("td").first().click();
  await page.click("#catalog-delete");
  await page.locator('.confirm-overlay [data-act="ok"]').click();
  await expect(page.locator("#catalog-modal")).toBeHidden({ timeout: 60_000 });
  await expect(page.locator("#catalog-table-area tbody tr").filter({ hasText: GOM })).toHaveCount(0, { timeout: 60_000 });

  expect(errors).toEqual([]);
});


test("collection: albums, photocards, filters", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    try {
      localStorage.setItem("kc-news-seen", "999");
    } catch {}
  });

  const albumName = `ZZCOL Album ${SUFFIX}`;
  const photocardName = `ZZCOL PC ${SUFFIX}`;
  const tag = `zzcoltag${SUFFIX}`;
  const artist = "ATEEZ";

  await page.goto("/");
  await page.fill("#auth-password", appPassword());
  await page.click("#auth-submit");
  await expect(page.locator("#app")).toBeVisible();

  await page.click('#main-tabs [data-workspace="collection"]');
  await expect(page.locator("#collection-view")).toBeVisible();

  // Nuovo album
  await openNew(page, "album");
  await expect(page.locator("#collection-modal")).toBeVisible();
  await page.fill('#collection-form-fields .field[data-key="name"] input', albumName);
  await page.selectOption('#collection-form-fields .field[data-key="artist"] select', artist);
  await page.selectOption('#collection-form-fields .field[data-key="type"] select', "Album");
  await page.fill('#collection-form-fields .field[data-key="quantity"] input', "2");
  await page.fill('#collection-form-fields .field[data-key="hashtags"] input', `${tag}, foo`);
  await page.click("#collection-save");
  await expect(page.locator("#collection-modal")).toBeHidden({ timeout: 60_000 });

  const albumCard = page.locator("#collection-grid .collection-card").filter({ hasText: albumName });
  await expect(albumCard).toBeVisible({ timeout: 60_000 });

  // Nuova photocard collegata all'album
  await page.click('.collection-tabs .stab[data-collection-tab="photocards"]');
  await openNew(page, "photocard");
  await expect(page.locator("#collection-modal")).toBeVisible();
  await page.fill('#collection-form-fields .field[data-key="name"] input', photocardName);
  await page.selectOption('#collection-form-fields .field[data-key="type"] select', "Album");
  await page.selectOption('#collection-form-fields .field[data-key="group"] select', "ATEEZ");
  await expect(
    page.locator('#collection-form-fields .field[data-key="members"] label[data-val="Hongjoong"]'),
  ).toBeVisible();
  await page.click('#collection-form-fields .field[data-key="members"] label[data-val="Hongjoong"]');
  await page.selectOption('#collection-form-fields .field[data-key="release"] select', {
    label: "GHP6",
  });
  await page.fill('#collection-form-fields .field[data-key="quantity"] input', "2");
  await page.selectOption('#collection-form-fields .field[data-key="status"] select', "iso");
  await page.fill('#collection-form-fields .field[data-key="hashtags"] input', tag);
  await page.click("#collection-save");
  await expect(page.locator("#collection-modal")).toBeHidden({ timeout: 60_000 });

  const photocardCard = page.locator("#collection-grid .collection-card").filter({ hasText: photocardName });
  await expect(photocardCard).toBeVisible({ timeout: 60_000 });
  await expect(photocardCard).toContainText("ISO");
  await expect(photocardCard).toContainText("×2");
  await expect(photocardCard).toContainText("GHP6");

  // Tab per gruppo
  const groupTab = page.locator("#collection-group-tabs .gtab").filter({ hasText: "ATEEZ" });
  await expect(groupTab).toBeVisible();
  await groupTab.click();
  await expect(photocardCard).toBeVisible();
  await expect(page.locator("#collection-filter-group")).toHaveCount(0);

  // Filtri photocard
  await page.fill("#collection-search", tag);
  await expect(photocardCard).toBeVisible();
  await page.click("#btn-collection-filters");
  await expect(page.locator("#collection-filters .filters-row")).toHaveCount(2);
  await expect(page.locator("#collection-filter-tag")).toHaveCount(0);
  await page.selectOption("#collection-filter-status", "owned");
  await expect(photocardCard).toBeHidden();
  await page.selectOption("#collection-filter-status", "iso");
  await expect(photocardCard).toBeVisible();
  const releaseValue = await page
    .locator("#collection-filter-release option")
    .filter({ hasText: "GHP6" })
    .first()
    .getAttribute("value");
  await page.selectOption("#collection-filter-release", releaseValue);
  await expect(photocardCard).toBeVisible();
  await page.click("#btn-collection-reset-filters");
  await expect(page.locator("#collection-filter-panel")).toBeHidden();
  await page.fill("#collection-search", "");

  // Modifica photocard
  await photocardCard.click();
  await expect(page.locator("#collection-modal")).toBeVisible();
  await page.selectOption('#collection-form-fields .field[data-key="status"] select', "otw");
  await page.fill('#collection-form-fields .field[data-key="quantity"] input', "3");
  await page.click("#collection-save");
  await expect(page.locator("#collection-modal")).toBeHidden({ timeout: 60_000 });
  await expect(photocardCard).not.toContainText("ISO");
  await expect(photocardCard).toContainText("OTW");
  await expect(photocardCard).toContainText("×3");

  // Filtro OTW
  await page.click("#btn-collection-filters");
  await page.selectOption("#collection-filter-status", "otw");
  await expect(photocardCard).toBeVisible();
  await page.selectOption("#collection-filter-status", "owned");
  await expect(photocardCard).toBeHidden();
  await page.click("#btn-collection-reset-filters");

  // Filtro album
  await page.click('.collection-tabs .stab[data-collection-tab="albums"]');
  await expect(albumCard).toBeVisible();
  const filterPanel = page.locator("#collection-filter-panel");
  if (await filterPanel.isHidden()) {
    await page.click("#btn-collection-filters");
  }
  await page.fill("#collection-search", tag);
  await expect(albumCard).toBeVisible();
  await page.fill("#collection-search", "");
  await page.click("#btn-collection-reset-filters");

  // Elimina photocard
  await page.click('.collection-tabs .stab[data-collection-tab="photocards"]');
  await expect(photocardCard).toBeVisible();
  await photocardCard.click();
  await expect(page.locator("#collection-modal")).toBeVisible();
  await page.click("#collection-delete");
  await page.locator('.confirm-overlay [data-act="ok"]').click();
  await expect(page.locator("#collection-modal")).toBeHidden({ timeout: 60_000 });
  await expect(page.locator("#collection-grid .collection-card").filter({ hasText: photocardName })).toHaveCount(0);

  // Elimina album
  await page.click('.collection-tabs .stab[data-collection-tab="albums"]');
  await expect(albumCard).toBeVisible();
  await albumCard.click();
  await expect(page.locator("#collection-modal")).toBeVisible();
  await page.click("#collection-delete");
  await page.locator('.confirm-overlay [data-act="ok"]').click();
  await expect(page.locator("#collection-modal")).toBeHidden({ timeout: 60_000 });
  await expect(page.locator("#collection-grid .collection-card").filter({ hasText: albumName })).toHaveCount(0);

  expect(errors).toEqual([]);
});

test("collection: Broadcast/Event uses one Event / Venue / Shop field", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    try { localStorage.setItem("kc-news-seen", "999"); } catch {}
  });

  const photocardName = `ZZCOL EV ${SUFFIX}`;
  const eventValue = "Aniteez in Color · Seoul";

  await page.goto("/");
  await page.fill("#auth-password", appPassword());
  await page.click("#auth-submit");
  await expect(page.locator("#main-view")).toBeVisible();

  await page.click('#main-tabs [data-workspace="collection"]');
  await page.click('.collection-tabs .stab[data-collection-tab="photocards"]');
  await openNew(page, "photocard");
  await expect(page.locator("#collection-modal")).toBeVisible();

  await page.fill('#collection-form-fields .field[data-key="name"] input', photocardName);
  await page.selectOption('#collection-form-fields .field[data-key="type"] select', "Broadcast/Event");
  await expect(page.locator('#collection-form-fields .field[data-key="eventVenueShop"]')).toBeVisible();
  await expect(page.locator('#collection-form-fields .field[data-key="event"]')).toHaveCount(0);
  await expect(page.locator('#collection-form-fields .field[data-key="venue"]')).toHaveCount(0);
  await page.fill(
    '#collection-form-fields .field[data-key="eventVenueShop"] input',
    eventValue,
  );
  await page.click("#collection-save");
  await expect(page.locator("#collection-modal")).toBeHidden({ timeout: 60_000 });

  const card = page.locator("#collection-grid .collection-card").filter({ hasText: photocardName });
  await expect(card).toBeVisible({ timeout: 60_000 });
  await expect(card).toContainText(eventValue);

  await card.click();
  await expect(page.locator("#collection-modal")).toBeVisible();
  await expect(
    page.locator('#collection-form-fields .field[data-key="eventVenueShop"] input'),
  ).toHaveValue(eventValue);
  await page.fill(
    '#collection-form-fields .field[data-key="eventVenueShop"] input',
    `${eventValue} · Pop-up`,
  );
  await page.click("#collection-save");
  await expect(page.locator("#collection-modal")).toBeHidden({ timeout: 60_000 });
  await expect(card).toContainText(`${eventValue} · Pop-up`);

  expect(errors).toEqual([]);
});

test("help: opens the guide and returns to the app", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    try {
      localStorage.setItem("kc-news-seen", "999");
      localStorage.setItem("kc-lang", "it");
    } catch {}
  });

  await page.goto("/");
  await page.fill("#auth-password", appPassword());
  await page.click("#auth-submit");
  await expect(page.locator("#main-view")).toBeVisible();

  await page.click("#btn-help");
  await expect(page.locator("#help-view")).toBeVisible();
  await expect(page.locator("#help-view h2")).toHaveText("Guida");
  await expect(page.locator("#main-tabs")).toBeHidden();
  await expect(page.locator("#btn-help")).toHaveClass(/(^|\s)on(\s|$)/);

  await expect(page.locator(".help-photocards")).toBeVisible();
  await expect(page.locator(".help-photocards img")).toHaveCount(4);
  await expect(page.locator(".help-photocard-card")).toHaveCount(4);
  await expect(page.locator(".help-photocard-example")).toHaveCount(4);
  const firstType = page.locator(".help-photocard-card").first();
  await expect(firstType.locator("h4")).toHaveText("Album");
  await expect(firstType.locator(".help-photocard-example")).toContainText("NCT 127");
  await expect(firstType.locator(".help-photocard-fields")).toBeVisible();
  await expect(page.locator(".help-photocard-card").nth(1)).toContainText("1.0");

  await expect(page.locator(".help-faq")).toBeVisible();
  const firstFaq = page.locator(".faq-item:not(.help-photocard-item)").first();
  await expect(firstFaq.locator("p")).toBeHidden();
  await firstFaq.locator("summary").click();
  await expect(firstFaq.locator("p")).toBeVisible();

  await page.click("#btn-help-back");
  await expect(page.locator("#help-view")).toBeHidden();
  await expect(page.locator("#main-view")).toBeVisible();
  await expect(page.locator("#btn-help")).not.toHaveClass(/(^|\s)on(\s|$)/);

  expect(errors).toEqual([]);
});

test("preferences: collection-only, start screen and layout", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    try {
      localStorage.setItem("kc-news-seen", "999");
    } catch {}
  });

  await page.goto("/");
  await page.fill("#auth-password", appPassword());
  await page.click("#auth-submit");
  await expect(page.locator("#main-view")).toBeVisible();

  await page.click("#btn-settings");
  await page.click('#mode-options [data-mode="collection"]');
  await expect(page.locator("#mode-options [data-mode=\"collection\"]")).toHaveClass(/on/);
  await page.click("#btn-back");
  await expect(page.locator("#collection-view")).toBeVisible();
  await expect(page.locator("#main-tabs")).toBeHidden();
  await expect(page.locator("#claims-subtabs")).toBeHidden();

  await page.reload();
  await expect(page.locator("#collection-view")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("#main-tabs")).toBeHidden();

  await page.click("#btn-settings");
  await page.click('#mode-options [data-mode="both"]');
  await page.click('#home-options [data-home="collection"]');
  await page.click("#btn-back");
  await expect(page.locator("#main-tabs")).toBeVisible();
  await expect(page.locator("#collection-view")).toBeVisible();

  await page.reload();
  await expect(page.locator("#collection-view")).toBeVisible({ timeout: 30_000 });
  await expect(page.locator("#main-tabs")).toBeVisible();

  await page.click("#btn-settings");
  await page.click('#mode-options [data-mode="both"]');
  await page.click('#home-options [data-home="claims"]');
  await page.click("#btn-back");
  await expect(page.locator("#main-view")).toBeVisible();

  expect(errors).toEqual([]);
});

test("mobile bottom sheet: drag handle closes the claim modal", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    try { localStorage.setItem("kc-news-seen", "999"); } catch {}
  });
  await page.goto("/");
  await page.fill("#auth-password", appPassword());
  await page.click("#auth-submit");
  await expect(page.locator("#main-view")).toBeVisible();

  await page.click("#btn-new");
  await expect(page.locator("#modal")).toBeVisible();
  await expect(page.locator("#modal .sheet-handle")).toBeVisible();
  await page.waitForTimeout(350);

  const box = await page.locator("#modal .sheet-handle").boundingBox();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + 180, { steps: 10 });
  await page.mouse.up();

  await expect(page.locator("#modal")).toBeHidden({ timeout: 3_000 });
});

test("template: select photocards, compose and export a JPEG", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    try {
      localStorage.setItem("kc-news-seen", "999");
      localStorage.setItem("kc-preferences", JSON.stringify({ mode: "both", home: "claims" }));
    } catch {}
  });

  const suffix = `${SUFFIX}-tpl`;
  const firstName = `ZZCOL Template A ${suffix}`;
  const secondName = `ZZCOL Template B ${suffix}`;
  const image = `${BASE_URL}/icons/icon-512.png`;
  const ids: string[] = [];

  try {
    for (const name of [firstName, secondName]) {
      const response = await apiCall("POST", "/api/photocards", {
        name,
        type: "Album",
        images: [image],
      });
      expect(response.ok()).toBeTruthy();
      const body = await response.json();
      ids.push(body.photocard.id);
    }

    await page.goto("/");
    await page.fill("#auth-password", appPassword());
    await page.click("#auth-submit");
    await expect(page.locator("#app")).toBeVisible();

    await page.click('#main-tabs [data-workspace="collection"]');
    await expect(page.locator("#collection-view")).toBeVisible();
    await page.click('.collection-tabs .stab[data-collection-tab="photocards"]');
    await page.fill("#collection-search", suffix);
    await expect(
      page.locator("#collection-grid .collection-card--photocard"),
    ).toHaveCount(2, { timeout: 60_000 });

    await page.click("#btn-collection-select");
    await page
      .locator("#collection-grid .collection-card--photocard")
      .filter({ hasText: firstName })
      .click();
    await page
      .locator("#collection-grid .collection-card--photocard")
      .filter({ hasText: secondName })
      .click();
    await expect(page.locator("#collection-select-count")).toContainText("2");
    await expect(page.locator("#collection-modal")).toBeHidden();

    await page.click("#btn-collection-create-template");
    await expect(page.locator("#tpl-editor")).toBeVisible({ timeout: 30_000 });
    await expect(page.locator("#tpl-stage canvas").first()).toBeVisible({
      timeout: 30_000,
    });
    await expect(page.locator("#tpl-loading")).toBeHidden({ timeout: 60_000 });
    await expect(page.locator("#tpl-count")).toContainText("2 card");
    await expect(page.locator("#tpl-watermark")).toBeChecked();

    await page.locator("#tpl-border-width").evaluate((element) => {
      (element as HTMLInputElement).value = "12";
      element.dispatchEvent(new Event("input", { bubbles: true }));
    });
    await expect(page.locator("#tpl-border-value")).toHaveText("12px");

    await page.locator(".tpl-bg-preset").first().click();
    await expect(page.locator("#tpl-bg-fit-field")).toBeVisible({
      timeout: 15_000,
    });
    await page.click('#tpl-bg-fit [data-fit="cover"]');
    await expect(page.locator('#tpl-bg-fit [data-fit="cover"]')).toHaveClass(/on/);

    await page.click('.tpl-tab[data-tab="text"]');
    await page.fill("#tpl-title-text", "ZZ Template");
    await page.click('.tpl-text-bg[data-text-bg="active"] [data-bg="dark"]');
    await expect(
      page.locator('.tpl-text-bg[data-text-bg="active"] [data-bg="dark"]'),
    ).toHaveClass(/on/);

    await page.click('.tpl-tab[data-tab="deco"]');
    await expect(page.locator("#tpl-sticker-picker")).toBeVisible();
    await expect(page.locator("#tpl-sticker-toggle")).toHaveCount(0);
    await page.click('.tpl-emoji-cat[data-category="kaomoji"]');
    await page
      .locator(".tpl-emoji-grid.is-kaomoji .tpl-emoji-btn")
      .first()
      .click();
    await expect(page.locator("#tpl-delete-emoji")).toBeEnabled();

    const downloadPromise = page.waitForEvent("download", { timeout: 60_000 });
    await page.click("#tpl-download");
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.jpg$/);

    await page.click("#tpl-back");
    await expect(page.locator("#tpl-confirm")).toBeVisible();
    await page.click("#tpl-confirm-discard");
    await expect(page.locator("#tpl-editor")).toHaveCount(0, { timeout: 10_000 });
    expect(errors).toEqual([]);
  } finally {
    for (const id of ids) {
      await apiCall("DELETE", `/api/photocards/${id}`);
    }
  }
});
