import type { Buff } from './buff';
import type { EventStep } from './event';
import type { RegionMonsters } from './item';
import type { Rarity } from './rarity';

export type RegionProgress =
  | 'mob'
  | 'elite'
  | 'boss'
  | 'curse'
  | 'blessing'
  | 'reward'
  | 'pedestal'
  | 'glitch';

export interface Blessing {
  buff: Buff;
  stacks: number;
  rarity: Rarity;
  restriction?: 'player' | 'enemy' | 'custom';
}

/**
 * A moddable definition that overrides the contents of a Mystical Region when
 * referenced from a MysticalKeyItem via `overrideRegion`.
 *
 * Any field left undefined falls back to the key's own override (e.g.
 * `key.overrideEncounterPool`) or the realm-derived defaults. When
 * `eventSteps` is set for a progress stage, the player encounters an event
 * portal before the default step (combat/blessing/etc.) at that stage, so
 * mods can narrate transitions, hand out curses, or steer the run.
 */
export interface MysticalRegionDefinition {
  id: string;
  /** Override the encounter pool (mob/elite/boss). Falls back to the key's
   *  `overrideEncounterPool`, then to `regionMonsterMap[key.realm]`. */
  encounterPool?: RegionMonsters;
  /** Override the faction curses applied to enemies. Falls back to
   *  `key.factionCurses`. */
  factionCurses?: string[];
  /** Event steps injected before each progress stage. When a stage has any
   *  steps, the player is shown an event portal; clicking it dispatches the
   *  steps via `startEvent`, runs them like a normal event, and returns the
   *  player to the region's default step for that stage. */
  eventSteps?: Partial<Record<RegionProgress, EventStep[]>>;
}

export type RegionContentType =
  | 'balanced'
  | 'elite'
  | 'brutal'
  | 'cursed'
  | 'blessed'
  | 'glitch'
  | 'linGlitch'
  | 'ancientRelic'
  | 'attunement';

export const contentTypeToDescription: Record<RegionContentType, string> = {
  attunement: "Powerful guardians protect the region's attunement gems.",
  balanced: 'The region is balanced.',
  elite: 'The region will test even the elite.',
  brutal: 'The region poses a brutal challenge.',
  cursed: 'The region is heavily cursed',
  blessed: 'The region contains many blessings',
  glitch:
    'The regi<glitch>£&</glitch> contains the <glitch>£%*!=+-)&</glitch> <glitch>_)*$</glitch>',
  linGlitch:
    'The regi<glitch>£&</glitch> allows exploring the <glitch>£%*!=+-)&</glitch> <glitch>_)*$</glitch>',
  ancientRelic:
    'This region has grown extremely unstable and dangerous due to its centuries without visit',
};

export const contentTypeToProgress: Record<RegionContentType, RegionProgress[]> = {
  attunement: ['curse', 'elite', 'curse', 'curse', 'elite', 'curse', 'boss', 'reward'],
  balanced: [
    'curse',
    'mob',
    'mob',
    'blessing',
    'elite',
    'curse',
    'mob',
    'blessing',
    'elite',
    'curse',
    'mob',
    'mob',
    'boss',
    'reward',
  ],
  elite: [
    'curse',
    'mob',
    'elite',
    'blessing',
    'elite',
    'curse',
    'mob',
    'blessing',
    'elite',
    'curse',
    'mob',
    'elite',
    'boss',
    'reward',
  ],
  cursed: [
    'blessing',
    'curse',
    'mob',
    'curse',
    'mob',
    'curse',
    'elite',
    'curse',
    'elite',
    'curse',
    'boss',
    'reward',
  ],
  blessed: [
    'blessing',
    'curse',
    'mob',
    'mob',
    'blessing',
    'mob',
    'curse',
    'mob',
    'blessing',
    'elite',
    'curse',
    'mob',
    'mob',
    'blessing',
    'elite',
    'reward',
  ],
  glitch: [
    'curse',
    'elite',
    'curse',
    'elite',
    'curse',
    'elite',
    'curse',
    'elite',
    'glitch',
    'reward',
  ],
  brutal: [
    'curse',
    'elite',
    'curse',
    'elite',
    'curse',
    'elite',
    'curse',
    'elite',
    'elite',
    'boss',
    'reward',
  ],
  linGlitch: [
    'curse',
    'elite',
    'curse',
    'elite',
    'curse',
    'elite',
    'curse',
    'elite',
    'elite',
    'boss',
    'reward',
  ],
  ancientRelic: [
    'curse',
    'curse',
    'elite',
    'curse',
    'elite',
    'boss',
    'curse',
    'elite',
    'boss',
    'reward',
  ],
};
