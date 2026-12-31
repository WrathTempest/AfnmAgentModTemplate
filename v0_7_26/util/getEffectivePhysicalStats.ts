import type { BreakthroughState } from '../types/breakthrough';
import type { Buff } from '../types/buff';
import type { CraftingBuff } from '../types/craftingBuff';
import type { PhysicalStatistic } from '../types/stat';
import firmamentBreachIcon from '../assets/locations/icon/fallenStar.png';
import { tr } from './translation';

/** Minimum value any physical stat can drop to under firmament breach pressure. */
export const FIRMAMENT_BREACH_FLOOR = 5;

/**
 * Display-only buff representing the incursion penalty already baked in to
 * `getEffectivePhysicalStats`. Pushed onto the player combat / crafting
 * entity so the player can see the accumulated total at a glance. Carries
 * no `stats` of its own; the actual stat reduction lives in the helper
 * above.
 */
const FIRMAMENT_BREACH_BUFF_BASE: Buff = {
  name: 'Incursion',
  displayName: tr('Incursion', {}, 'buff'),
  icon: firmamentBreachIcon,
  canStack: true,
  tooltip: tr(
    'The firmament tears at your foundation. Lose <num>2</num> physical statistics per active incursion.',
    {},
    'buff',
  ),
  stats: undefined,
  stacks: 1,
  colour: 'darkred',
};

/**
 * Builds the display buff with the current stack count, or undefined when
 * no incursions are active. The stack count equals the number of active
 * incursions, which matches the per-stat penalty.
 */
export const getFirmamentBreachBuff = (breakthrough: BreakthroughState): Buff | undefined => {
  const incursions = breakthrough.lifeFlourishing?.activeIncursions?.length ?? 0;
  if (incursions <= 0) return undefined;
  return { ...FIRMAMENT_BREACH_BUFF_BASE, stacks: incursions };
};

/** Crafting-side mirror of `getFirmamentBreachBuff`. Same display purpose. */
export const getFirmamentBreachCraftingBuff = (
  breakthrough: BreakthroughState,
): CraftingBuff | undefined => {
  const incursions = breakthrough.lifeFlourishing?.activeIncursions?.length ?? 0;
  if (incursions <= 0) return undefined;
  return {
    name: 'Incursion',
    displayName: tr('Incursion', {}, 'buff'),
    icon: firmamentBreachIcon,
    canStack: true,
    tooltip: tr(
      'The firmament tears at your foundation. Lose <num>2</num> physical statistics per active incursion.',
      {},
      'buff',
    ),
    stats: undefined,
    effects: [],
    stacks: incursions,
    displayLocation: 'none',
  };
};

/**
 * Each active firmament incursion subtracts 2 from every physical stat,
 * floored at FIRMAMENT_BREACH_FLOOR. This is the runtime application of the
 * incursion debuff; it stacks linearly with the count of active incursions.
 *
 * Returns a fresh object so callers can use it as a drop-in substitute for
 * `player.physicalStats`.
 */
export const getEffectivePhysicalStats = (
  base: Record<PhysicalStatistic, number>,
  breakthrough: BreakthroughState,
): Record<PhysicalStatistic, number> => {
  const incursions = breakthrough.lifeFlourishing?.activeIncursions?.length ?? 0;
  if (incursions <= 0) return base;
  const out: Record<PhysicalStatistic, number> = { ...base };
  (Object.keys(out) as PhysicalStatistic[]).forEach((key) => {
    out[key] = Math.max(FIRMAMENT_BREACH_FLOOR, out[key] - incursions * 2);
  });
  return out;
};
