import { resonantGongVfx } from '../../vfx/signatures/gapProfiles';
import { gongState } from '../../vfx/states/combatStates';
import { Buff, MountItem } from '../../../types';
import { Rarity } from '../../../types/rarity';
import { getMountSpeed } from '../../../util/getMountSpeed';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/mount/resonantTempestGong.png';

const BURST_ROUNDS = 5;

const RINGS = 'rings';
const TOLLS = 'tolls';

const READY = `${TOLLS} >= ${BURST_ROUNDS}`;

const makeGatheringPeal = (perRing: number, barrierPerRing: number): Buff => ({
  vfx: [resonantGongVfx],
  vfxState: gongState(icon),
  name: 'Gathering Peal',
  icon,
  canStack: false,
  stats: undefined,
  initialState: { [RINGS]: '0', [TOLLS]: '0' },
  stateTooltip: `Stacks: <num>{${RINGS}}</num><br/>Rounds: <num>{${TOLLS}}</num> / <num>${BURST_ROUNDS}</num>`,
  tooltip: `Each time you take damage to your health, gain a stack.<br/>At the end of every <num>${BURST_ROUNDS}</num> rounds, deal {round.damage.amount} damage and gain {round.barrier.amount} barrier per stack, then lose all stacks.`,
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
      kind: 'barrier',
      condition: { kind: 'condition', condition: READY },
      amount: {
        value: barrierPerRing,
        stat: 'artefactpower',
        scaling: RINGS,
        upgradeKey: 'pealBarrier',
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

const sublimeHarmonies: MountItem['upgradeHarmonies'] = {
  forge: harmonyStatUpgrade('stats_speed', 'Speed'),
  alchemical: harmonyStatUpgrade('pealBarrier', 'Gathering Peal Barrier'),
  resonance: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  inscription: harmonyStatUpgrade('peal', 'Gathering Peal', {
    tooltip: 'Increase the damage dealt per stack by <num>{change}%</num>',
  }),
};

const resonantDescription =
  'A thick ring of pale crystal sits inside the rim of this bronze gong, held by small metal clamps. You feel it trembling through the frame when you step aboard. Each strike produces a low bronze note beneath a clear, higher tone that lingers as you rise from the ground.';

const makeGong = (
  name: string,
  rarity: Rarity,
  speedMult: number,
  charismaMult: number,
  perRing: number,
  barrierPerRing: number,
): MountItem => ({
  kind: 'mount',
  speed: getMountSpeed('lifeFlourishing', 'Late', speedMult),
  charisma: getClothingCharisma('lifeFlourishing', charismaMult),
  buffs: [
    { buff: makeGatheringPeal(perRing, barrierPerRing), buffStacks: { value: 1, stat: undefined } },
  ],
  name,
  description: resonantDescription,
  icon,
  customTransform: 'translate3d(5px, 45px, 0) scale(0.7)',
  stacks: 1,
  rarity,
  realm: 'lifeFlourishing',
  ...(rarity === 'incandescent' ? { upgradeHarmonies: sublimeHarmonies } : {}),
});

export const resonantTempestGong = makeGong(
  'Resonant Tempest Gong',
  'empowered',
  0.8,
  0.4,
  0.5,
  0.2,
);
export const resonantTempestGongPlus = makeGong(
  'Resonant Tempest Gong+',
  'resplendent',
  1,
  0.5,
  0.6,
  0.25,
);
export const resonantTempestGongS = makeGong(
  'Resonant Tempest Gong S',
  'incandescent',
  1.2,
  0.6,
  0.7,
  0.3,
);

export const resonantTempestGongs = [
  resonantTempestGong,
  resonantTempestGongPlus,
  resonantTempestGongS,
];
