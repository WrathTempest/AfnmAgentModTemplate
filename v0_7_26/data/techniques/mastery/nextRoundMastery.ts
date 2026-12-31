import { Buff } from '../../../types/buff';
import { rarities, Rarity } from '../../../types/rarity';
import {
  TechniqueEffect,
  TechniqueMastery,
  TechniqueMasteryBonusPool,
  TechniqueMasteryKindMap,
  TechniqueMasteryRarityMap,
} from '../../../types/technique';
import { tr } from '../../../util/translation';

/**
 * Defers a finisher's surge to the next round.
 *
 * Pillar Creation masteries grant "single round" surge buffs that are wiped at
 * the end of the round they are gained. A finisher is always the last technique
 * in a stance, so it has no later technique to spend the surge on and loses it
 * immediately. For finishers we instead wrap each surge in a container buff: it
 * sits inert until the start of the next round, then grants the real surge
 * (which lives that whole round as normal) and removes itself. Reusing the
 * finisher each round keeps the surge up continuously, since each new container
 * fires on the following round's start.
 */

/**
 * A single-round surge is a buff whose only round effect is to negate itself at
 * the end of the round. Multi-round buffs (stack decay, halving, etc.) already
 * outlive the finisher's round, so they are left untouched.
 */
const isSingleRoundSurge = (buff: Buff): boolean =>
  buff.onRoundEffects?.length === 1 && buff.onRoundEffects[0].kind === 'negate';

const makeNextRoundContainer = (surge: Buff): Buff => ({
  name: `${surge.name} (Next Round)`,
  icon: surge.icon,
  canStack: false,
  deweight: true,
  stats: {},
  tooltip: tr('At the start of the next round, gain <name>{buffName}</name>.', {
    buffName: surge.name,
  }),
  onRoundStartEffects: [
    {
      kind: 'buffSelf',
      buff: surge,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
});

const toNextRoundEffect = (effect: TechniqueEffect): TechniqueEffect =>
  (effect.kind === 'buffSelf' || effect.kind === 'buffTarget') && isSingleRoundSurge(effect.buff)
    ? { ...effect, buff: makeNextRoundContainer(effect.buff) }
    : effect;

const toNextRoundMastery = (mastery: TechniqueMastery): TechniqueMastery =>
  mastery.kind === 'effect'
    ? { ...mastery, effects: mastery.effects.map(toNextRoundEffect) }
    : mastery;

const toNextRoundRarityMap = (rarityMap: TechniqueMasteryRarityMap): TechniqueMasteryRarityMap => ({
  rarity: rarityMap.rarity,
  ...(rarityMap.condition !== undefined ? { condition: rarityMap.condition } : {}),
  ...(Object.fromEntries(
    rarities.map((rarity): [Rarity, TechniqueMastery | undefined] => {
      const mastery = rarityMap[rarity];
      return [rarity, mastery ? toNextRoundMastery(mastery) : undefined];
    }),
  ) as Record<Rarity, TechniqueMastery | undefined>),
});

/** Transforms a kind map so its single-round surges become next-round containers. */
export const toNextRoundKindMap = <K extends Partial<TechniqueMasteryKindMap>>(kindMap: K): K => {
  const result: Partial<TechniqueMasteryKindMap> = {};
  for (const kind of Object.keys(kindMap) as (keyof TechniqueMasteryKindMap)[]) {
    const namePool = kindMap[kind];
    if (!namePool) {
      continue;
    }
    result[kind] = Object.fromEntries(
      Object.entries(namePool).map(([name, rarityMap]) => [name, toNextRoundRarityMap(rarityMap)]),
    );
  }
  return result as K;
};

/** Returns a copy of a mastery pool whose pillar creation surges are deferred to the next round. */
export const toFinisherMasteryPool = <T extends TechniqueMasteryBonusPool>(pool: T): T => ({
  ...pool,
  pillarCreation: toNextRoundKindMap(pool.pillarCreation),
});
