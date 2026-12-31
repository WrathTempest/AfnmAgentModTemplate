import { resonantGongVfx } from '../../vfx/signatures/gapProfiles';
import { gongState } from '../../vfx/states/combatStates';
import { Buff, MountItem } from '../../../types';
import { Rarity } from '../../../types/rarity';
import { Realm, realmToTier } from '../../../types/realm';
import { getMountSpeed } from '../../../util/getMountSpeed';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/mount/thunderpealGong.png';

/**
 * The Shen Henda arena's champion prize, cast once a year for each bracket and handed out nowhere
 * else. It shares its black bronze and its long low note with the Stillwater Mirror the same
 * brackets pay out, so a winner leaves the sand carrying a mirror for the hand and a gong for the
 * feet.
 *
 * It counts every hit the rider takes in internal state, and at the end of every fifth round it
 * spends the count in one burst of damage and resets.
 *
 * Two things make it its own. No other mount holds internal state (the rest grant a flat stat, heal
 * or shield on a tick, stack a resource, roll a random buff, or debuff the opponent at the bell),
 * and nothing anywhere pays out on a fixed round rhythm. It also inverts the usual mount incentive:
 * the harder the fight goes against the rider, the bigger the burst, so it rewards the build that
 * plants itself and eats the exchange.
 *
 * Sequencing notes, both verified rather than assumed:
 *  - `setState` writes back into the live expression scope (executeBuff calls `variables.set`), so
 *    the toll counter incremented by the first round effect is visible to the conditions under it.
 *    The burst therefore fires on the fifth round, not the sixth.
 *  - Round effects run with the holder as `source` and the opponent as `target`
 *    (roundHandling.runRoundBuffsForEntity), so the `damage` below lands on the opponent.
 *  - Neither state key is `target` or any other reserved variable name, since `createBuffVariables`
 *    merges internalState straight into the expression scope.
 *
 * Cast for the Qi Condensation and Core Formation brackets only, matching the mirror and the
 * marrow. The two lower brackets pay in stones, dust and elixir. Sublime is Core Formation only,
 * as with the rest of the line.
 */

/** Rounds between bursts. */
const BURST_ROUNDS = 5;

/**
 * Hits taken, and rounds elapsed since the last burst. Neither is called `stacks`: internalState is
 * merged over the expression scope in `createBuffVariables`, so that name would shadow the buff's
 * real stack count.
 */
const RINGS = 'rings';
const TOLLS = 'tolls';

/** True on the round the count is spent. */
const READY = `${TOLLS} >= ${BURST_ROUNDS}`;

const makeGatheringPeal = (perRing: number): Buff => ({
  vfx: [resonantGongVfx],
  vfxState: gongState(icon),
  name: 'Gathering Peal',
  icon,
  canStack: false,
  stats: undefined,
  initialState: { [RINGS]: '0', [TOLLS]: '0' },
  stateTooltip: `Stacks: <num>{${RINGS}}</num><br/>Rounds: <num>{${TOLLS}}</num> / <num>${BURST_ROUNDS}</num>`,
  tooltip: `Each time you take damage to your health, gain a stack.<br/>At the end of every <num>${BURST_ROUNDS}</num> rounds, deal {round.damage.amount} damage per stack, then lose all stacks.`,
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'setState',
          key: RINGS,
          mode: 'add',
          value: { value: 1, stat: undefined },
        },
      ],
    },
  ],
  onRoundEffects: [
    {
      kind: 'setState',
      key: TOLLS,
      mode: 'add',
      value: { value: 1, stat: undefined },
    },
    {
      kind: 'damage',
      condition: { kind: 'condition', condition: READY },
      amount: {
        value: perRing,
        stat: 'artefactpower',
        scaling: RINGS,
        upgradeKey: 'peal',
      },
    },
    {
      kind: 'setState',
      key: RINGS,
      value: { value: 0, stat: undefined },
      condition: { kind: 'condition', condition: READY },
    },
    {
      kind: 'setState',
      key: TOLLS,
      value: { value: 0, stat: undefined },
      condition: { kind: 'condition', condition: READY },
    },
  ],
  stacks: 1,
});

const DESCRIPTION =
  "A disc of black bronze as wide as a man's shoulders, hung in a frame of the same metal and struck once to open every bout on the Shen Henda sand. Ridden, it holds a hand's breadth above the road and sounds a long low note each time it rises or turns, so the street hears a champion coming from the far end of it.";

/** Sublime-only. The burst is the whole of the gong, so it gets its own harmony. */
const sublimeHarmonies: MountItem['upgradeHarmonies'] = {
  forge: harmonyStatUpgrade('stats_speed', 'Speed'),
  resonance: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  inscription: harmonyStatUpgrade('peal', 'Gathering Peal', {
    tooltip: 'Increase the damage dealt per stack by <num>{change}%</num>',
  }),
};

const makeGong = (
  realm: Realm,
  suffix: string,
  rarity: Rarity,
  speedMult: number,
  charismaMult: number,
  perRing: number,
): MountItem => ({
  kind: 'mount',
  speed: getMountSpeed(realm, 'Late', speedMult),
  charisma: getClothingCharisma(realm, charismaMult),
  buffs: [{ buff: makeGatheringPeal(perRing), buffStacks: { value: 1, stat: undefined } }],
  name: `Thunderpeal Gong${suffix} (${realmToTier[realm]})`,
  description: DESCRIPTION,
  icon,
  customTransform: 'translate3d(5px, 45px, 0) scale(0.7)',
  stacks: 1,
  rarity,
  realm,
  ...(rarity === 'incandescent' ? { upgradeHarmonies: sublimeHarmonies } : {}),
});

export const thunderpealGongIII = makeGong('qiCondensation', '', 'empowered', 0.8, 0.4, 0.25);
export const thunderpealGongIIIPlus = makeGong('qiCondensation', '+', 'resplendent', 1, 0.5, 0.3);

export const thunderpealGongIV = makeGong('coreFormation', '', 'empowered', 0.8, 0.4, 0.35);
export const thunderpealGongIVPlus = makeGong('coreFormation', '+', 'resplendent', 1, 0.5, 0.4);
/** Sublime is Core Formation only, matching the rest of the arena line. */
export const thunderpealGongIVS = makeGong('coreFormation', ' S', 'incandescent', 1.2, 0.6, 0.5);

export const thunderpealGongUV: MountItem = {
  ...makeGong('pillarCreation', ' U', 'resplendent', 1.2, 0.6, 0.5),
  speed: getMountSpeed('pillarCreation', 'Early', 1.2),
  upgradedFrom: thunderpealGongIVS,
  upgradeHarmonies: thunderpealGongIVS.upgradeHarmonies,
};

/** The gong a bracket of this realm pays out. */
export const thunderpealGongMap: Partial<Record<Realm, MountItem>> = {
  qiCondensation: thunderpealGongIII,
  coreFormation: thunderpealGongIV,
};

/** The perfect-craft counterpart of {@link thunderpealGongMap}. */
export const thunderpealGongPlusMap: Partial<Record<Realm, MountItem>> = {
  qiCondensation: thunderpealGongIIIPlus,
  coreFormation: thunderpealGongIVPlus,
};

/** The sublime-craft counterpart of {@link thunderpealGongMap}. Core Formation only. */
export const thunderpealGongSMap: Partial<Record<Realm, MountItem>> = {
  coreFormation: thunderpealGongIVS,
};

export const thunderpealGongs = [
  thunderpealGongIII,
  thunderpealGongIIIPlus,
  thunderpealGongIV,
  thunderpealGongIVPlus,
  thunderpealGongIVS,
  thunderpealGongUV,
];
