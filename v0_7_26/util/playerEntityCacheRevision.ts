// Keep this dependency-free: builders, translations and mod registries all use it.
let revision = 0;

export const getPlayerEntityCacheRevision = (): number => revision;

/** Invalidate derived previews after changes outside immutable game state. */
export const invalidatePlayerEntityCaches = (): void => {
  revision++;
};
