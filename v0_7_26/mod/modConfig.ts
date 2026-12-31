const MOD_CONFIG_KEY = 'mod_manager_config';

export interface ModConfigEntry {
  path: string;
  enabled: boolean;
  order: number;
  displayName?: string;
  author?: string;
  version?: string;
}

export interface ModConfig {
  mods: ModConfigEntry[];
}

export const loadModConfig = (): ModConfig => {
  try {
    const stored = localStorage.getItem(MOD_CONFIG_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Failed to load mod config:', error);
  }
  return { mods: [] };
};

export const saveModConfig = (config: ModConfig): void => {
  try {
    localStorage.setItem(MOD_CONFIG_KEY, JSON.stringify(config));
  } catch (error) {
    console.error('Failed to save mod config:', error);
  }
};

export const updateModConfigMetadata = (
  path: string,
  metadata: { author?: string; version?: string },
): void => {
  try {
    const config = loadModConfig();
    const entry = config.mods.find((m) => m.path === path);
    if (entry) {
      if (metadata.author) entry.author = metadata.author;
      if (metadata.version) entry.version = metadata.version;
    }
    saveModConfig(config);
  } catch (error) {
    console.error('Failed to update mod config metadata:', error);
  }
};

export const mergeModLists = (
  discoveredPaths: string[],
  savedConfig: ModConfig,
  displayNames?: Map<string, string>,
  localModPaths: string[] = [],
): ModConfigEntry[] => {
  const pathToConfig = new Map<string, ModConfigEntry>();

  // Load existing config
  savedConfig.mods.forEach((entry) => {
    pathToConfig.set(entry.path, entry);
  });

  // Find max order for new mods
  let maxOrder = 0;
  savedConfig.mods.forEach((entry) => {
    if (entry.order > maxOrder) {
      maxOrder = entry.order;
    }
  });

  // Merge with discovered mods
  const result: ModConfigEntry[] = [];

  discoveredPaths.forEach((path) => {
    // Older versions stored local paths relative to the working directory.
    const legacyPath = localModPaths.includes(path)
      ? `./mods/${path.split(/[/\\]/).pop()}`
      : undefined;
    const existing =
      pathToConfig.get(path) ?? (legacyPath ? pathToConfig.get(legacyPath) : undefined);
    const displayName = displayNames?.get(path);
    if (existing) {
      result.push({ ...existing, path, displayName: displayName ?? existing.displayName });
    } else {
      // New mod - add at end with enabled: true
      maxOrder++;
      result.push({
        path,
        enabled: true,
        order: maxOrder,
        displayName,
      });
    }
  });

  // Sort by order
  result.sort((a, b) => a.order - b.order);

  return result;
};
