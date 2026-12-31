import { Buff } from '../../types/buff';
import { Rarity, rarities, rarityToColour, rarityToTier } from '../../types';
import brutalSurgeIcon from '../../assets/blessing/brutalSurge.png';

/**
 * One Vital Surge buff per healer rarity tier. Higher tiers are stronger, and
 * each tier is an independent buff (unique name) so a team's healers of
 * different quality each grant their own. `stacksAreDays` means the stack count
 * is the remaining duration in days (set when the buff is created in the rest
 * tile of createTileEventSteps), not a multiplier on the effect.
 */
const makeVitalSurge = (rarity: Rarity): Buff => {
  const tier = rarities.indexOf(rarity) + 1; // 1 (mundane) .. 6 (transcendent)
  return {
    name: `Vital Surge (${rarityToTier[rarity]})`,
    icon: brutalSurgeIcon,
    colour: rarityToColour[rarity],
    canStack: true,
    stats: {
      maxhp: {
        value: (2 * tier) / 100,
        stat: 'maxhp',
      },
      power: {
        value: (3 * tier) / 100,
        stat: 'power',
      },
      damageBoost: {
        value: 3 * tier,
        stat: undefined,
      },
    },
    onRoundEffects: [],
    stacks: 1,
    stacksAreDays: true,
  };
};

export const vitalSurgeBuffs: Record<Rarity, Buff> = rarities.reduce(
  (acc, rarity) => {
    acc[rarity] = makeVitalSurge(rarity);
    return acc;
  },
  {} as Record<Rarity, Buff>,
);

/**
 * Days of Vital Surge granted by `count` healers of the same rarity resting at
 * a rest tile. A base that survives several tile moves, extended by each extra
 * healer of that rarity. (stacks are days, so this is the stack count granted.)
 */
export const vitalSurgeDurationDays = (count: number): number => 120 + count * 60;
