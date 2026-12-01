import { createPage, queryDatabaseAll } from "./notion.js";
import { DBS, claimToProperties, normalizeRow } from "./normalize.js";
import {
  createGom,
  createReleaseRecord,
  listGoms,
  listGroups,
  listReleases,
  seedGroups,
} from "./catalogs.js";
import {
  createAlbum,
  createPhotocard,
  listAlbums,
  listPhotocards,
} from "./collection.js";

const DB_KEY = "unified";

function claimKey(claim: any): string {
  return [claim.name || "", claim.group || "", claim.comeback || "", claim.claimed || ""].join("|");
}

function deletedAtOf(page: any): string | null {
  return page.properties?.["Deleted at"]?.date?.start ?? null;
}

export async function buildBackup(profileName: string) {
  const [pages, groups, goms, releases, albums, photocards] = await Promise.all([
    queryDatabaseAll(DBS[DB_KEY].id),
    listGroups(),
    listGoms(),
    listReleases(),
    listAlbums(),
    listPhotocards(),
  ]);
  const claims = pages
    .filter((page) => !deletedAtOf(page))
    .map((page) => normalizeRow(DB_KEY, page));
  const trash = pages
    .filter((page) => Boolean(deletedAtOf(page)))
    .map((page) => normalizeRow(DB_KEY, page));

  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: { name: profileName },
    groups,
    goms,
    releases,
    albums,
    photocards,
    claims,
    trash,
  };
}

export async function restoreBackup(backup: any, profileName: string) {
  if (!backup || backup.version !== 1) {
    throw new Error("Backup non valido o versione non supportata");
  }

  const [existingGroups, existingGoms, releasesBefore, pages] = await Promise.all([
    listGroups(),
    listGoms(),
    listReleases(),
    queryDatabaseAll(DBS[DB_KEY].id),
  ]);

  const groupNames = new Set(existingGroups.map((group) => group.name));
  const groupsToSeed = (Array.isArray(backup.groups) ? backup.groups : []).filter(
    (group: any) => group?.name && !groupNames.has(group.name),
  );
  const createdGroups = groupsToSeed.length ? await seedGroups(groupsToSeed) : 0;

  const currentReleases = await listReleases();
  const releaseKeys = new Set(
    currentReleases.map((release) => `${release.group}::${release.name}`),
  );
  const missingReleases = (Array.isArray(backup.releases) ? backup.releases : [])
    .map((release: any) => ({
      name: String(release?.name ?? "").trim(),
      group: String(release?.group ?? "").trim(),
      date: release?.date,
      notes: release?.notes,
    }))
    .filter(
      (release: any) =>
        release.name && release.group && !releaseKeys.has(`${release.group}::${release.name}`),
    );
  for (const release of missingReleases) {
    const key = `${release.group}::${release.name}`;
    if (releaseKeys.has(key)) continue;
    await createReleaseRecord(release);
    releaseKeys.add(key);
  }
  const createdReleases = (await listReleases()).length - releasesBefore.length;
  const finalReleases = await listReleases();
  const releaseByKey = new Map(
    finalReleases.map((release) => [`${release.group}::${release.name}`, release.id]),
  );
  const releaseMap = new Map<string, string>();
  for (const release of Array.isArray(backup.releases) ? backup.releases : []) {
    if (!release?.id) continue;
    const newId = releaseByKey.get(`${release.group}::${release.name}`);
    if (newId) releaseMap.set(String(release.id), newId);
  }

  const handles = new Set(existingGoms.map((gom) => gom.handle));
  let createdGoms = 0;
  for (const gom of Array.isArray(backup.goms) ? backup.goms : []) {
    const handle = String(gom?.handle ?? "").trim();
    if (!handle || handles.has(handle)) continue;
    await createGom({ handle, notes: gom.notes });
    handles.add(handle);
    createdGoms++;
  }

  const existingAlbums = await listAlbums();
  const albumKeys = new Set(
    existingAlbums.map((album) => `${album.name}|${album.artist}`),
  );
  let createdAlbums = 0;
  for (const album of Array.isArray(backup.albums) ? backup.albums : []) {
    const name = String(album?.name ?? "").trim();
    if (!name) continue;
    const key = `${name}|${String(album?.artist ?? "").trim()}`;
    if (albumKeys.has(key)) continue;
    await createAlbum({
      name,
      artist: album.artist,
      type: album.type ?? album.format,
      images: album.images,
      hashtags: album.hashtags,
      quantity: album.quantity,
      iso: album.iso ?? album.wishlist,
      wtt: album.wtt,
      wts: album.wts,
      otw: album.otw,
      notes: album.notes,
    });
    albumKeys.add(key);
    createdAlbums++;
  }

  const existingPhotocards = await listPhotocards();
  const photocardKeys = new Set(
    existingPhotocards.map(
      (item) => `${item.name}|${item.group}|${item.members.join(",")}`,
    ),
  );
  let createdPhotocards = 0;
  for (const photocard of Array.isArray(backup.photocards) ? backup.photocards : []) {
    const name = String(photocard?.name ?? "").trim();
    if (!name) continue;
    const members = Array.isArray(photocard.members) ? photocard.members : [];
    const key = `${name}|${String(photocard.group ?? "").trim()}|${members.join(",")}`;
    if (photocardKeys.has(key)) continue;
    await createPhotocard({
      name,
      group: photocard.group,
      members,
      shop: photocard.shop,
      round: photocard.round,
      event: photocard.event,
      venue: photocard.venue,
      eventVenueShop:
        photocard.eventVenueShop ||
        [photocard.event, photocard.venue, photocard.shop].filter(Boolean).join(" · "),
      merchType: photocard.merchType,
      type: photocard.type,
      releaseId: photocard.releaseId
        ? releaseMap.get(String(photocard.releaseId)) || null
        : null,
      images: photocard.images,
      hashtags: photocard.hashtags,
      quantity: photocard.quantity,
      iso: photocard.iso ?? photocard.wishlist,
      wtt: photocard.wtt,
      wts: photocard.wts,
      otw: photocard.otw,
      notes: photocard.notes,
    });
    photocardKeys.add(key);
    createdPhotocards++;
  }

  const existingClaims = pages.map((page) => normalizeRow(DB_KEY, page));
  const keys = new Set(existingClaims.map(claimKey));

  async function restoreClaim(claim: any, deletedAt: string | null): Promise<boolean> {
    if (!claim?.name || keys.has(claimKey(claim))) return false;
    const properties = claimToProperties(DB_KEY, claim) as Record<string, unknown>;
    if (deletedAt) {
      properties["Deleted at"] = { date: { start: deletedAt } };
    }
    await createPage(DBS[DB_KEY].id, properties);
    keys.add(claimKey(claim));
    return true;
  }

  let createdClaims = 0;
  for (const claim of Array.isArray(backup.claims) ? backup.claims : []) {
    if (await restoreClaim(claim, null)) createdClaims++;
  }
  let createdTrash = 0;
  for (const claim of Array.isArray(backup.trash) ? backup.trash : []) {
    if (await restoreClaim(claim, claim.deletedAt || new Date().toISOString())) {
      createdTrash++;
    }
  }

  return {
    restored: {
      groups: createdGroups,
      goms: createdGoms,
      releases: createdReleases,
      albums: createdAlbums,
      photocards: createdPhotocards,
      claims: createdClaims,
      trash: createdTrash,
    },
    profileName: backup.profile?.name ? String(backup.profile.name) : profileName,
  };
}
