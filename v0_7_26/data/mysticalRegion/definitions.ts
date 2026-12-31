import { MysticalRegionDefinition } from '../../types/mysticalRegion';

/**
 * Registry of every mystical region definition known to the game, keyed by
 * `definition.id`. Mods append their definitions here via
 * `modAPI.actions.addMysticalRegionDefinition`; base-game definitions (if any
 * are added later) would populate this map directly.
 */
export const mysticalRegionDefinitionMap: Record<string, MysticalRegionDefinition> = {};

/**
 * Ordered list of every registered definition, useful for diagnostics and
 * iteration when a key references a definition that does not exist.
 */
export const mysticalRegionDefinitionsList: MysticalRegionDefinition[] = [];
