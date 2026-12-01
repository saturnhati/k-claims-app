// Backend finto per la modalità demo (?demo=1).
// Espone window.KCDemo.request(path, opts) con la stessa interfaccia di api().
// Nessuna chiamata di rete verso Notion: tutto vive in memoria + localStorage.
(function () {
  const STORAGE_KEY = "kc-demo-state-v1";
  const SEED = window.KC_DEMO_SEED;

  if (!SEED) {
    console.warn("[demo] fixture demo mancanti");
    return;
  }

  let state = null;

  function clone(value) {
    return value === undefined ? value : JSON.parse(JSON.stringify(value));
  }

  function nowIso() {
    return new Date().toISOString();
  }

  function uid(prefix) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
  }

  function list(value) {
    return Array.isArray(value)
      ? value.map((item) => String(item).trim()).filter(Boolean)
      : [];
  }

  function text(value) {
    return String(value ?? "").trim();
  }

  function numberOrNull(value) {
    if (value === null || value === undefined || value === "") return null;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }

  function bool(value) {
    return Boolean(value);
  }

  function normalizeMembers(value) {
    if (!Array.isArray(value)) return [];
    return value
      .map((row) => ({
        member: text(row?.member),
        quantity: Math.max(1, Number(row?.quantity) || 1),
        note: text(row?.note),
      }))
      .filter((row) => row.member);
  }

  function normalizePayment(value) {
    return {
      amount: numberOrNull(value?.amount),
      date: value?.date ? String(value.date) : null,
    };
  }

  function normalizePayments(value) {
    const source = value && typeof value === "object" ? value : {};
    return {
      init: normalizePayment(source.init),
      ems: normalizePayment(source.ems),
      customs: normalizePayment(source.customs),
      doms: normalizePayment(source.doms),
    };
  }

  function readStored() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // quota piena o storage disabilitato: la demo resta in memoria
    }
  }

  function ensureState() {
    if (state) return state;
    const stored = readStored();
    if (stored && stored.version === SEED.version && Array.isArray(stored.claims)) {
      state = stored;
    } else {
      state = clone(SEED);
    }
    for (const key of ["groups", "releases", "goms", "claims", "albums", "photocards", "meta"]) {
      if (!Array.isArray(state[key])) state[key] = [];
    }
    if (!state.profileName) state.profileName = SEED.profileName || "Demo";
    persist();
    return state;
  }

  function init(options) {
    const opts = options || {};
    if (opts.reset) {
      state = clone(SEED);
      for (const key of ["groups", "releases", "goms", "claims", "albums", "photocards", "meta"]) {
        if (!Array.isArray(state[key])) state[key] = [];
      }
      if (!state.profileName) state.profileName = "Demo";
      persist();
      return state;
    }
    return ensureState();
  }

  function reset() {
    return init({ reset: true });
  }

  function getProfileName() {
    return ensureState().profileName || "Demo";
  }

  function activeClaims() {
    return state.claims.filter((claim) => !claim.deletedAt);
  }

  function trashClaims() {
    return state.claims.filter((claim) => Boolean(claim.deletedAt));
  }

  function findById(collection, id) {
    return collection.find((item) => item.id === id) || null;
  }

  function groupsWithReleases() {
    return state.groups
      .map((group) => ({
        ...group,
        comebacks: state.releases
          .filter((release) => release.group === group.name)
          .map((release) => release.name),
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }

  function listClaims(includeTrash) {
    const claims = activeClaims().slice().sort((a, b) =>
      String(b.createdAt).localeCompare(String(a.createdAt)),
    );
    if (!includeTrash) return { claims };
    const trash = trashClaims()
      .slice()
      .sort((a, b) => String(b.deletedAt).localeCompare(String(a.deletedAt)));
    return { claims, trash };
  }

  function applyClaimInput(claim, input, existing) {
    const source = input && typeof input === "object" ? input : {};
    if (source.name !== undefined) claim.name = text(source.name);
    if (source.group !== undefined) claim.group = text(source.group);
    if (source.comeback !== undefined) claim.comeback = text(source.comeback);
    if (source.category !== undefined) claim.category = text(source.category);
    if (source.store !== undefined) claim.store = text(source.store);
    if (source.gom !== undefined) claim.gom = text(source.gom);
    if (source.status !== undefined) claim.status = text(source.status);
    if (source.memberDetails !== undefined) {
      claim.memberDetails = normalizeMembers(source.memberDetails);
    }
    if (source.members !== undefined) {
      claim.members = list(source.members);
    } else if (source.memberDetails !== undefined) {
      claim.members = [...new Set(claim.memberDetails.map((row) => row.member))];
    }
    if (source.round !== undefined) claim.round = numberOrNull(source.round);
    if (source.itemType !== undefined) claim.itemType = text(source.itemType);
    if (source.claimType !== undefined) claim.claimType = text(source.claimType);
    if (source.currency !== undefined) claim.currency = text(source.currency) || "EUR";
    if (source.paymentMethods !== undefined) claim.paymentMethods = list(source.paymentMethods);
    if (source.masterlist !== undefined) claim.masterlist = text(source.masterlist);
    if (source.claimed !== undefined) claim.claimed = source.claimed ? String(source.claimed) : null;
    if (source.batchFilled !== undefined) claim.batchFilled = bool(source.batchFilled);
    if (source.notes !== undefined) claim.notes = text(source.notes);
    if (source.images !== undefined) claim.images = list(source.images);
    if (source.payments !== undefined) claim.payments = normalizePayments(source.payments);
    claim.updatedAt = nowIso();
    claim.lastEdited = claim.updatedAt;
    claim.db = "unified";
    claim.dbLabel = "Claims";
    if (!existing) {
      claim.id = uid("demo-claim");
      claim.archived = false;
      claim.url = "";
      claim.createdAt = claim.updatedAt;
      claim.deletedAt = null;
    }
    return claim;
  }

  function createClaim(input) {
    if (!text(input?.name)) throw new Error("Nome mancante");
    const base = {
      db: "unified",
      dbLabel: "Claims",
      archived: false,
      url: "",
      deletedAt: null,
      name: "",
      group: "",
      comeback: "",
      category: "",
      store: "",
      gom: "",
      status: "",
      members: [],
      memberDetails: [],
      round: null,
      itemType: "",
      claimType: "",
      currency: "EUR",
      paymentMethods: [],
      masterlist: "",
      claimed: null,
      batchFilled: false,
      notes: "",
      images: [],
      payments: normalizePayments({}),
    };
    const claim = applyClaimInput(base, input, false);
    state.claims.unshift(claim);
    persist();
    return { claim: clone(claim) };
  }

  function updateClaim(id, input) {
    const claim = findById(state.claims, id);
    if (!claim) throw new Error("Claim non trovato");
    if (input?.name !== undefined && !text(input.name)) throw new Error("Nome mancante");
    applyClaimInput(claim, input, true);
    persist();
    return { claim: clone(claim) };
  }

  function deleteClaim(id) {
    const claim = findById(state.claims, id);
    if (!claim) throw new Error("Claim non trovato");
    claim.deletedAt = nowIso();
    claim.updatedAt = claim.deletedAt;
    claim.lastEdited = claim.deletedAt;
    persist();
    return { ok: true };
  }

  function restoreClaim(id) {
    const claim = findById(state.claims, id);
    if (!claim) throw new Error("Claim non trovato");
    claim.deletedAt = null;
    claim.updatedAt = nowIso();
    claim.lastEdited = claim.updatedAt;
    persist();
    return { claim: clone(claim) };
  }

  function archiveClaim(id) {
    const index = state.claims.findIndex((claim) => claim.id === id);
    if (index === -1) throw new Error("Claim non trovato");
    state.claims.splice(index, 1);
    persist();
    return { ok: true };
  }

  function createGroup(input) {
    const name = text(input?.name);
    if (!name) throw new Error("Nome gruppo mancante");
    if (state.groups.some((group) => group.name.toLowerCase() === name.toLowerCase())) {
      throw new Error("Gruppo già esistente");
    }
    const group = {
      id: uid("demo-group"),
      name,
      members: list(input?.members),
      comebacks: list(input?.comebacks),
      followed: input?.followed === undefined ? true : bool(input.followed),
    };
    state.groups.push(group);
    syncGroupReleases(group.name, group.comebacks);
    persist();
    return { group: clone(group) };
  }

  function syncGroupReleases(groupName, comebacks) {
    if (!groupName) return;
    const desired = new Set(list(comebacks));
    for (const name of desired) {
      if (!state.releases.some((release) => release.group === groupName && release.name === name)) {
        state.releases.push({
          id: uid("demo-release"),
          name,
          group: groupName,
          date: null,
          notes: "",
        });
      }
    }
    state.releases = state.releases.filter(
      (release) => release.group !== groupName || desired.has(release.name),
    );
  }

  function updateGroup(id, input) {
    const group = findById(state.groups, id);
    if (!group) throw new Error("Gruppo non trovato");
    const oldName = group.name;
    if (input?.name !== undefined) {
      const name = text(input.name);
      if (name) group.name = name;
    }
    if (input?.members !== undefined) group.members = list(input.members);
    if (input?.followed !== undefined) group.followed = bool(input.followed);
    let comebacks = null;
    if (input?.comebacks !== undefined) {
      comebacks = list(input.comebacks);
      group.comebacks = comebacks;
    }
    if (group.name !== oldName) {
      for (const claim of state.claims) {
        if (claim.group === oldName) claim.group = group.name;
      }
      for (const release of state.releases) {
        if (release.group === oldName) release.group = group.name;
      }
    }
    if (comebacks !== null) syncGroupReleases(group.name, comebacks);
    persist();
    return { group: clone(group) };
  }

  function deleteGroup(id) {
    const group = findById(state.groups, id);
    if (!group) throw new Error("Gruppo non trovato");
    state.groups = state.groups.filter((item) => item.id !== id);
    state.releases = state.releases.filter((release) => release.group !== group.name);
    persist();
    return { ok: true };
  }

  function seedGroups(inputs) {
    let created = 0;
    for (const input of Array.isArray(inputs) ? inputs : []) {
      const name = text(input?.name);
      if (!name || state.groups.some((group) => group.name === name)) continue;
      const group = {
        id: uid("demo-group"),
        name,
        members: list(input?.members),
        comebacks: list(input?.comebacks),
        followed: input?.followed === undefined ? true : bool(input.followed),
      };
      state.groups.push(group);
      syncGroupReleases(name, group.comebacks);
      created += 1;
    }
    persist();
    return { created };
  }

  function createGom(input) {
    const handle = text(input?.handle);
    if (!handle) throw new Error("Nick mancante");
    if (state.goms.some((gom) => gom.handle.toLowerCase() === handle.toLowerCase())) {
      throw new Error("GOM già esistente");
    }
    const gom = { id: uid("demo-gom"), handle, notes: text(input?.notes) };
    state.goms.push(gom);
    persist();
    return { gom: clone(gom) };
  }

  function updateGom(id, input) {
    const gom = findById(state.goms, id);
    if (!gom) throw new Error("GOM non trovata");
    const oldHandle = gom.handle;
    if (input?.handle !== undefined) {
      const handle = text(input.handle);
      if (
        handle &&
        state.goms.some((item) => item.id !== id && item.handle.toLowerCase() === handle.toLowerCase())
      ) {
        throw new Error("GOM già esistente");
      }
      if (handle) gom.handle = handle;
    }
    if (input?.notes !== undefined) gom.notes = text(input.notes);
    if (gom.handle !== oldHandle) {
      for (const claim of state.claims) {
        if (claim.gom === oldHandle) claim.gom = gom.handle;
      }
    }
    persist();
    return { gom: clone(gom) };
  }

  function deleteGom(id) {
    const gom = findById(state.goms, id);
    if (!gom) throw new Error("GOM non trovata");
    state.goms = state.goms.filter((item) => item.id !== id);
    persist();
    return { ok: true };
  }

  function createRelease(input) {
    const name = text(input?.name);
    const group = text(input?.group);
    if (!name) throw new Error("Nome release mancante");
    if (!group) throw new Error("Gruppo mancante");
    if (state.releases.some((release) => release.group === group && release.name === name)) {
      throw new Error("Release già esistente per questo gruppo");
    }
    const release = {
      id: uid("demo-release"),
      name,
      group,
      date: input?.date ? String(input.date) : null,
      notes: text(input?.notes),
    };
    state.releases.push(release);
    persist();
    return { release: clone(release) };
  }

  function updateRelease(id, input) {
    const release = findById(state.releases, id);
    if (!release) throw new Error("Release non trovata");
    const oldName = release.name;
    const oldGroup = release.group;
    if (input?.name !== undefined) {
      const name = text(input.name);
      if (name) release.name = name;
    }
    if (input?.group !== undefined) {
      const group = text(input.group);
      if (group) release.group = group;
    }
    if (input?.date !== undefined) release.date = input.date ? String(input.date) : null;
    if (input?.notes !== undefined) release.notes = text(input.notes);
    if (release.name !== oldName || release.group !== oldGroup) {
      for (const claim of state.claims) {
        if (claim.group === oldGroup && claim.comeback === oldName) {
          if (release.group !== oldGroup) claim.group = release.group;
          if (release.name !== oldName) claim.comeback = release.name;
        }
      }
    }
    persist();
    return { release: clone(release) };
  }

  function deleteRelease(id) {
    const release = findById(state.releases, id);
    if (!release) throw new Error("Release non trovata");
    state.releases = state.releases.filter((item) => item.id !== id);
    persist();
    return { ok: true };
  }

  function newAlbum(input) {
    const album = {
      id: uid("demo-album"),
      name: text(input?.name),
      artist: text(input?.artist),
      type: text(input?.type) || "Album",
      images: list(input?.images),
      hashtags: list(input?.hashtags),
      quantity: Number(input?.quantity) || 1,
      iso: bool(input?.iso ?? input?.wishlist),
      wtt: bool(input?.wtt),
      wts: bool(input?.wts),
      otw: bool(input?.otw),
      notes: text(input?.notes),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    if (!album.name) throw new Error("Nome album mancante");
    return album;
  }

  function applyAlbumInput(album, input) {
    if (input?.name !== undefined) album.name = text(input.name);
    if (input?.artist !== undefined) album.artist = text(input.artist);
    if (input?.type !== undefined || input?.format !== undefined) {
      album.type = text(input.type !== undefined ? input.type : input.format) || "Album";
    }
    if (input?.images !== undefined) album.images = list(input.images);
    if (input?.hashtags !== undefined) album.hashtags = list(input.hashtags);
    if (input?.quantity !== undefined) album.quantity = Number(input.quantity) || 1;
    const iso = input?.iso !== undefined ? input.iso : input?.wishlist;
    if (iso !== undefined) album.iso = bool(iso);
    if (input?.wtt !== undefined) album.wtt = bool(input.wtt);
    if (input?.wts !== undefined) album.wts = bool(input.wts);
    if (input?.otw !== undefined) album.otw = bool(input.otw);
    if (input?.notes !== undefined) album.notes = text(input.notes);
    album.updatedAt = nowIso();
    return album;
  }

  function createAlbum(input) {
    const album = newAlbum(input);
    state.albums.push(album);
    persist();
    return { album: clone(album) };
  }

  function updateAlbum(id, input) {
    const album = findById(state.albums, id);
    if (!album) throw new Error("Album non trovato");
    applyAlbumInput(album, input);
    persist();
    return { album: clone(album) };
  }

  function deleteAlbum(id) {
    const album = findById(state.albums, id);
    if (!album) throw new Error("Album non trovato");
    state.albums = state.albums.filter((item) => item.id !== id);
    persist();
    return { ok: true };
  }

  function normalizePhotocardType(type) {
    if (type === "POB" || type === "Lucky Draw") return "POB/LD";
    if (type === "Event") return "Broadcast/Event";
    return type || "Album";
  }

  function newPhotocard(input) {
    const photocard = {
      id: uid("demo-photocard"),
      name: text(input?.name),
      group: text(input?.group),
      members: list(input?.members),
      shop: text(input?.shop),
      round: numberOrNull(input?.round),
      event: "",
      venue: "",
      eventVenueShop: text(input?.eventVenueShop),
      merchType: text(input?.merchType),
      type: normalizePhotocardType(text(input?.type)),
      releaseId: input?.releaseId ? String(input.releaseId) : null,
      hashtags: list(input?.hashtags),
      images: list(input?.images),
      quantity: Number(input?.quantity) || 1,
      iso: bool(input?.iso ?? input?.wishlist),
      wtt: bool(input?.wtt),
      wts: bool(input?.wts),
      otw: bool(input?.otw),
      notes: text(input?.notes),
      createdAt: nowIso(),
      updatedAt: nowIso(),
    };
    if (!photocard.name) throw new Error("Nome photocard mancante");
    return photocard;
  }

  function applyPhotocardInput(photocard, input) {
    if (input?.name !== undefined) photocard.name = text(input.name);
    if (input?.group !== undefined) photocard.group = text(input.group);
    if (input?.members !== undefined) photocard.members = list(input.members);
    if (input?.shop !== undefined) photocard.shop = text(input.shop);
    if (input?.round !== undefined) photocard.round = numberOrNull(input.round);
    if (input?.eventVenueShop !== undefined) {
      photocard.eventVenueShop = text(input.eventVenueShop);
    }
    if (input?.merchType !== undefined) photocard.merchType = text(input.merchType);
    if (input?.type !== undefined) {
      photocard.type = normalizePhotocardType(text(input.type));
    }
    if (input?.releaseId !== undefined) {
      photocard.releaseId = input.releaseId ? String(input.releaseId) : null;
    }
    if (input?.hashtags !== undefined) photocard.hashtags = list(input.hashtags);
    if (input?.images !== undefined) photocard.images = list(input.images);
    if (input?.quantity !== undefined) photocard.quantity = Number(input.quantity) || 1;
    const iso = input?.iso !== undefined ? input.iso : input?.wishlist;
    if (iso !== undefined) photocard.iso = bool(iso);
    if (input?.wtt !== undefined) photocard.wtt = bool(input.wtt);
    if (input?.wts !== undefined) photocard.wts = bool(input.wts);
    if (input?.otw !== undefined) photocard.otw = bool(input.otw);
    if (input?.notes !== undefined) photocard.notes = text(input.notes);
    photocard.updatedAt = nowIso();
    return photocard;
  }

  function createPhotocard(input) {
    const photocard = newPhotocard(input);
    state.photocards.push(photocard);
    persist();
    return { photocard: clone(photocard) };
  }

  function updatePhotocard(id, input) {
    const photocard = findById(state.photocards, id);
    if (!photocard) throw new Error("Photocard non trovata");
    applyPhotocardInput(photocard, input);
    persist();
    return { photocard: clone(photocard) };
  }

  function deletePhotocard(id) {
    const photocard = findById(state.photocards, id);
    if (!photocard) throw new Error("Photocard non trovata");
    state.photocards = state.photocards.filter((item) => item.id !== id);
    persist();
    return { ok: true };
  }

  function readAsDataUrl(blob) {
    return new Promise((resolve) => {
      if (typeof FileReader === "undefined" || !(blob instanceof Blob) || !blob.size) {
        resolve("");
        return;
      }
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ""));
      reader.onerror = () => resolve("");
      reader.readAsDataURL(blob);
    });
  }

  async function upload(body) {
    const dataUrl = await readAsDataUrl(body);
    return { url: dataUrl || "/help/photocards/album.jpg" };
  }

  function buildBackup() {
    return {
      version: 1,
      exportedAt: nowIso(),
      demo: true,
      profile: { name: getProfileName() },
      groups: clone(state.groups),
      goms: clone(state.goms),
      releases: clone(state.releases),
      albums: clone(state.albums),
      photocards: clone(state.photocards),
      claims: clone(activeClaims()),
      trash: clone(trashClaims()),
    };
  }

  function restoreBackup(backup) {
    if (!backup || backup.version !== 1) {
      throw new Error("Backup non valido o versione non supportata");
    }
    const zero = { claims: 0, groups: 0, goms: 0, releases: 0, albums: 0, photocards: 0 };
    return { restored: zero };
  }

  async function request(path, opts) {
    const options = opts || {};
    const url = new URL(path, "https://kc.local");
    const route = url.pathname.replace(/^\/api/, "");
    const method = String(options.method || "GET").toUpperCase();
    let body = options.body;
    if (typeof body === "string") {
      try {
        body = JSON.parse(body);
      } catch {
        body = {};
      }
    }
    if (!body || typeof body !== "object") body = {};

    ensureState();

    if (route === "/auth/session") {
      return { user: { name: getProfileName() } };
    }
    if (route === "/auth/logout") {
      return { ok: true };
    }
    if (route === "/auth/update-user" && method === "POST") {
      const name = text(body.name);
      if (!name) throw new Error("Nome mancante");
      state.profileName = name;
      persist();
      return { user: { name } };
    }

    if (route === "/upload" && method === "POST") {
      return upload(options.body);
    }

    if (route === "/meta") {
      return { dbs: clone(state.meta) };
    }

    if (route === "/catalogs" && method === "GET") {
      return {
        groups: groupsWithReleases(),
        goms: clone(state.goms).sort((a, b) => a.handle.localeCompare(b.handle)),
        releases: clone(state.releases).sort(
          (a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name),
        ),
      };
    }

    if (route === "/claims" && method === "GET") {
      return listClaims(url.searchParams.get("includeTrash") === "1");
    }
    if (route === "/claims/trash" && method === "GET") {
      const claims = trashClaims()
        .slice()
        .sort((a, b) => String(b.deletedAt).localeCompare(String(a.deletedAt)));
      return { claims: clone(claims) };
    }
    if (route === "/claims" && method === "POST") {
      return createClaim(body);
    }
    if (route === "/claims/import" && method === "POST") {
      if (typeof body?.csv !== "string" || !body.csv.trim()) throw new Error("CSV mancante");
      return { imported: 0 };
    }

    const claimMatch = route.match(/^\/claims\/([^/]+)(\/restore|\/permanent)?$/);
    if (claimMatch) {
      const id = claimMatch[1];
      const action = claimMatch[2];
      if (action === "/restore" && method === "POST") return restoreClaim(id);
      if (action === "/permanent" && method === "DELETE") return archiveClaim(id);
      if (!action && method === "PATCH") return updateClaim(id, body);
      if (!action && method === "DELETE") return deleteClaim(id);
    }

    if (route === "/groups" && method === "GET") {
      return { groups: groupsWithReleases() };
    }
    if (route === "/groups" && method === "POST") return createGroup(body);
    if (route === "/groups/seed" && method === "POST") return seedGroups(body?.groups);
    const groupMatch = route.match(/^\/groups\/([^/]+)$/);
    if (groupMatch) {
      if (method === "PATCH") return updateGroup(groupMatch[1], body);
      if (method === "DELETE") return deleteGroup(groupMatch[1]);
    }

    if (route === "/goms" && method === "GET") {
      return { goms: clone(state.goms).sort((a, b) => a.handle.localeCompare(b.handle)) };
    }
    if (route === "/goms" && method === "POST") return createGom(body);
    const gomMatch = route.match(/^\/goms\/([^/]+)$/);
    if (gomMatch) {
      if (method === "PATCH") return updateGom(gomMatch[1], body);
      if (method === "DELETE") return deleteGom(gomMatch[1]);
    }

    if (route === "/releases" && method === "GET") {
      return {
        releases: clone(state.releases).sort(
          (a, b) => a.group.localeCompare(b.group) || a.name.localeCompare(b.name),
        ),
      };
    }
    if (route === "/releases" && method === "POST") return createRelease(body);
    const releaseMatch = route.match(/^\/releases\/([^/]+)$/);
    if (releaseMatch) {
      if (method === "PATCH") return updateRelease(releaseMatch[1], body);
      if (method === "DELETE") return deleteRelease(releaseMatch[1]);
    }

    if (route === "/albums" && method === "GET") {
      return { albums: clone(state.albums).sort((a, b) => a.name.localeCompare(b.name)) };
    }
    if (route === "/albums" && method === "POST") return createAlbum(body);
    const albumMatch = route.match(/^\/albums\/([^/]+)$/);
    if (albumMatch) {
      if (method === "PATCH") return updateAlbum(albumMatch[1], body);
      if (method === "DELETE") return deleteAlbum(albumMatch[1]);
    }

    if (route === "/photocards" && method === "GET") {
      return {
        photocards: clone(state.photocards).sort((a, b) => a.name.localeCompare(b.name)),
      };
    }
    if (route === "/photocards" && method === "POST") return createPhotocard(body);
    const photocardMatch = route.match(/^\/photocards\/([^/]+)$/);
    if (photocardMatch) {
      if (method === "PATCH") return updatePhotocard(photocardMatch[1], body);
      if (method === "DELETE") return deletePhotocard(photocardMatch[1]);
    }

    if (route === "/backup" && method === "GET") return buildBackup();
    if (route === "/backup/restore" && method === "POST") return restoreBackup(body?.backup);

    throw new Error(`Endpoint non supportato: ${method} ${route}`);
  }

  window.KCDemo = {
    init,
    reset,
    request,
    getProfileName,
    getState: () => clone(ensureState()),
  };
})();
