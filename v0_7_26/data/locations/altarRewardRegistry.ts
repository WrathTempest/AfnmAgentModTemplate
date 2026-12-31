import type { CompressionAltarBuilding, GameLocation } from '../../types/location';

export type AltarBreakthroughReward = CompressionAltarBuilding['breakthroughReward'];

/**
 * Decouples `getCoreFormationAltarStats` from the full location graph.
 *
 * The util needs each beaten altar's `breakthroughReward` keyed by location
 * name, but importing `locationMap` directly forms an import cycle:
 * location data -> breakthrough docs -> item tooltips -> createPlayerCombatEntity
 * -> getCoreFormationAltarStats -> locations. `locations.ts` builds this registry
 * at module load instead, and the util reads from here.
 *
 * A registered key means the name is a known world location (value is its altar
 * reward, or `null` when the location has no altar reward). An absent key means
 * the name is a house altar, which uses the compression-altar fallback reward.
 */
const altarRewards = new Map<string, AltarBreakthroughReward | null>();

const extractAltarReward = (location: GameLocation): AltarBreakthroughReward =>
  location.buildings?.find((e) => e.kind === 'altar')?.breakthroughReward;

/**
 * Fully invalidate and rebuild the registry from the canonical location list.
 * Called on initial load and after any mod mutates locations or buildings, so
 * additions, building changes, and removals are all reflected.
 */
export const rebuildAltarRewards = (locations: GameLocation[]): void => {
  altarRewards.clear();
  for (const loc of locations) {
    altarRewards.set(loc.name, extractAltarReward(loc) ?? null);
  }
};

/** True when the name is a known world location (vs a house altar). */
export const isRegisteredAltarLocation = (locationName: string): boolean =>
  altarRewards.has(locationName);

/** The location's altar reward, or undefined if it has none. */
export const getLocationAltarReward = (locationName: string): AltarBreakthroughReward =>
  altarRewards.get(locationName) ?? undefined;
