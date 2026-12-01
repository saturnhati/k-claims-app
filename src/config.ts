export interface AppConfig {
  token: string;
  claimsDbId: string;
  groupsDbId: string;
  releasesDbId: string;
  gomsDbId: string;
  albumsDbId: string;
  photocardsDbId: string;
  parentPageId?: string;
  profileName?: string;
}

let current: AppConfig | null = null;

export function setConfig(config: AppConfig): void {
  current = { ...config };
}

export function getConfig(): AppConfig {
  if (!current) {
    throw new Error("Configurazione Notion non impostata");
  }
  return current;
}

export function hasConfig(): boolean {
  return Boolean(current?.token);
}
