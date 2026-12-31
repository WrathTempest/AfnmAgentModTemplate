import type { Buff, BuffEffect } from '../../../types/buff';
import type { EnemyEntity } from '../../../types/entity';
import type { Technique } from '../../../types/technique';
import { flag } from '../../../util/flag';
import image from '../../../assets/monster/heavenfall/bronze-bell-warden.png';
import bandIcon from '../../../assets/monster/techniques/buff5.png';
import clapperIcon from '../../../assets/monster/techniques/attack1.png';
import tollIcon from '../../../assets/monster/techniques/attackBig.png';
import collectionIcon from '../../../assets/monster/techniques/attackBig2.png';
import muffleIcon from '../../../assets/monster/techniques/block1.png';
import { hardBone } from '../../items/material/bone';
import { hardScale } from '../../items/material/scale';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { coreFragment } from '../../items/treasure/coreFragment';
import bronzeBellWardenHitImageAsset from '../../../assets/monster/heavenfall/bronze-bell-warden-hit.png';
import bronzeBellWardenOffensiveImageAsset from '../../../assets/monster/heavenfall/bronze-bell-warden-offensive.png';

const healingFractionPerBand = 0.25;
const maximumBands = 9;

const prepareHealingRound: BuffEffect[] = [
  {
    kind: 'setState',
    condition: { kind: 'condition', condition: 'healingRound != round' },
    key: 'healingProgress',
    value: { value: 0, stat: undefined },
  },
  { kind: 'setState', key: 'healingRound', value: { value: 1, stat: undefined, eqn: 'round' } },
];

const debtRepaid: Buff = {
  name: 'Bell Debt Repaid',
  icon: bandIcon,
  canStack: false,
  stacks: 1,
  stats: undefined,
  tooltip: 'You can repay <name>Bell Debt</name> again next round.',
  onRoundEffects: [{ kind: 'negate' }],
};

const bellDebt: Buff = {
  name: 'Bell Debt',
  icon: bandIcon,
  type: 'none',
  canStack: true,
  stacks: 1,
  maxStacks: maximumBands,
  stats: undefined,
  initialState: { healingProgress: '0', paidBands: '0', healingRound: '-1' },
  tooltip: `At the end of each round, take {round.damageSelf.amount} damage per stack.<br>When your combined healing in a round reaches <num>${healingFractionPerBand * 100}%</num> of your max health, remove a stack.<br>This deals {triggered.damage.amount} damage to the <name>Bronze Bell Warden</name>. This can happen once per round.`,
  stateTooltip: 'Healing this round: <num>{healingProgress}</num>',
  onRoundStartEffects: prepareHealingRound,
  onRoundEffects: [
    { kind: 'damageSelf', amount: { value: 0.5, stat: 'power', scaling: 'stacks' } },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'healthHealed',
      effects: [
        // A regeneration buff can heal before this buff's round-start hook runs.
        ...prepareHealingRound,
        {
          kind: 'setState',
          key: 'paidBands',
          value: {
            value: 1,
            stat: undefined,
            eqn: `min(1 - min(1, ${flag(debtRepaid.name)}), floor((healingProgress + healAmount) / (target.maxhp * ${healingFractionPerBand})))`,
          },
        },
        {
          kind: 'setState',
          key: 'healingProgress',
          value: {
            value: 1,
            stat: undefined,
            eqn: `min(target.maxhp * ${healingFractionPerBand}, healingProgress + healAmount)`,
          },
        },
        {
          // Keep the round limit even if the final debt stack is removed and
          // Bind the Debt applies a fresh instance later in the same round.
          kind: 'buffSelf',
          condition: { kind: 'condition', condition: 'paidBands > 0' },
          buff: debtRepaid,
          amount: { value: 1, stat: undefined },
        },
        {
          kind: 'damage',
          condition: { kind: 'condition', condition: 'paidBands > 0' },
          // A debuff's scaling uses its applier, so maxhp is the Warden's health.
          amount: { value: 0.02, stat: 'maxhp', eqn: 'paidBands' },
        },
        { kind: 'add', amount: { value: -1, stat: undefined, eqn: 'paidBands' } },
      ],
    },
  ],
};

const muffledBell: Buff = {
  name: 'Muffled Bell',
  icon: muffleIcon,
  canStack: false,
  stacks: 1,
  stats: {
    dr: { value: 40, stat: undefined },
    weakness: { value: 40, stat: undefined },
  },
  onRoundEffects: [{ kind: 'negate' }],
};

const bindTheDebt: Technique = {
  name: 'Bind the Debt',
  icon: bandIcon,
  type: 'none',
  effects: [
    { kind: 'damage', amount: { value: 0.8, stat: 'power' } },
    { kind: 'buffTarget', buff: bellDebt, amount: { value: 3, stat: undefined } },
  ],
};

const bronzeClapper: Technique = {
  name: 'Bronze Clapper',
  icon: clapperIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 2.2, stat: 'power' } }],
};

const threefoldToll: Technique = {
  name: 'Threefold Toll',
  icon: tollIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: { value: 0.9, stat: 'power' },
      hits: { value: 3, stat: undefined },
    },
  ],
};

const collectTheDebt: Technique = {
  name: 'Collect the Debt',
  icon: collectionIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.5,
        stat: 'power',
        customScaling: { multiplier: 1, scaling: `target.${bellDebt.name}` },
      },
    },
  ],
};

const muffleTheBell: Technique = {
  name: 'Muffle the Bell',
  icon: muffleIcon,
  type: 'none',
  effects: [{ kind: 'buffSelf', buff: muffledBell, amount: { value: 1, stat: undefined } }],
};

// Healing pays down the damaging bands and sends backlash into the bell.
// Binding, collection, and a guarded recovery round form the repeating cycle.
// Visuals: Bronze Bell Warden, squat bronze bell puppet, three stone feet, heavy striker arm, visible clapper, bell guardian, bronze automaton, bell construct
export const bronzeBellWarden: EnemyEntity = {
  name: 'Bronze Bell Warden',
  image,
  offensiveImage: { image: bronzeBellWardenOffensiveImageAsset, scale: 1 },
  hitImage: { image: bronzeBellWardenHitImageAsset, scale: 1 },
  imageScale: 1.3,
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'hard+',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Bind the Debt',
      techniques: [
        bindTheDebt,
        bronzeClapper,
        bronzeClapper,
        threefoldToll,
        bronzeClapper,
        bronzeClapper,
      ],
    },
    {
      name: 'Collect the Debt',
      techniques: [
        threefoldToll,
        bronzeClapper,
        threefoldToll,
        bronzeClapper,
        bronzeClapper,
        collectTheDebt,
      ],
    },
    {
      name: 'Muffled Bell',
      techniques: [
        muffleTheBell,
        bronzeClapper,
        bronzeClapper,
        bronzeClapper,
        bronzeClapper,
        bronzeClapper,
      ],
    },
  ],
  stanceRotation: [
    { kind: 'single', stance: 'Bind the Debt' },
    { kind: 'single', stance: 'Collect the Debt' },
    { kind: 'single', stance: 'Muffled Bell' },
  ],
  rotationOverrides: [],
  drops: [
    { item: coreFragment, amount: 1, chance: 0.7 },
    { item: spiritCoreMap.coreFormation, amount: 1, chance: 1 },
    { item: hardBone, amount: 1, chance: 0.5 },
    { item: hardScale, amount: 1, chance: 0.5 },
  ],
};
