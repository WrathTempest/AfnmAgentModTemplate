import { Buff, ClothingItem } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon from '../../../assets/item/clothing/spiritboundGarb.png';
import debuffIcon from '../../../assets/item/clothing/spiritboundGarb.png';

const spiritboundBaseHarmonies: ClothingItem['upgradeHarmonies'] = {
  resonance: harmonyStatUpgrade('stats_defense', 'Armour'),
  forge: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
  alchemical: harmonyStatUpgrade('wardPercent', 'Ward Absorption'),
  inscription: harmonyStacksStep('membraneStacks', 'Shattered Membrane', 3),
};

const spiritboundCarapaceHarmonies: ClothingItem['upgradeHarmonies'] = {
  ...spiritboundBaseHarmonies,
  eccentricDecree: harmonyStacksStep('carapaceStacks', 'Tempered Carapace', 3),
};

// ── Tier I (Body Forging) ─────────────────────────────────────────────────────
// Pure absorption. The ward takes damage so you don't have to.

const wardI: Buff = {
  name: 'Spiritbound Ward',
  icon,
  canStack: false,
  stats: undefined,
  guardianIntercept: {
    percent: { value: 16, stat: undefined },
    maxHp: { value: getFlatHealth('bodyForging', 'Late', 4), stat: undefined },
  },
  stacks: 1,
  combatImage: {
    position: 'guardian',
    image: icon,
  },
};

export const spiritboundGarb: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('bodyForging', 1.5),
  stats: {
    defense: getClothingDefense('bodyForging', 0.5),
    barrierMitigation: 5,
  },
  buffs: [{ buff: wardI, buffStacks: { value: 1, stat: undefined } }],
  name: 'Spiritbound Garb',
  description:
    'Found on a dead cultivator at the crossroads, lying clean in the verge grass while the wounds beneath had stripped the body to bone. The qi in it is dense, layered, old work. Bound in formation that fitfully fight to stay alive. Continued refinement seems possible.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'bodyForging',
};

// ── Tier II (Meridian Opening) ────────────────────────────────────────────────
// The ward breaks back. Destroying it leaves a mark on whoever did it.

const shatteredMembraneII: Buff = {
  name: 'Shattered Membrane',
  icon: debuffIcon,
  canStack: true,
  stats: {
    vulnerability: { value: 4, stat: undefined, scaling: 'stacks' },
  },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
  stacks: 1,
};

const wardII: Buff = {
  name: 'Spiritbound Ward',
  icon,
  canStack: false,
  stats: undefined,
  tooltip: 'When destroyed, inflict {buffTarget.amount} of {buffTarget.buff} to the attacker.',
  triggeredBuffEffects: [
    {
      trigger: 'guardianBroken.Spiritbound Ward',
      effects: [
        {
          kind: 'buffTarget',
          buff: shatteredMembraneII,
          amount: { value: 5, stat: undefined, upgradeKey: 'membraneStacks' },
        },
      ],
    },
  ],
  guardianIntercept: {
    percent: { value: 17, stat: undefined, upgradeKey: 'wardPercent' },
    maxHp: { value: getFlatHealth('meridianOpening', 'Late', 4), stat: undefined },
  },
  stacks: 1,
  combatImage: {
    position: 'guardian',
    image: icon,
  },
};

export const spiritboundGarbII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('meridianOpening', 1.5),
  stats: {
    defense: getClothingDefense('meridianOpening', 0.5),
    barrierMitigation: 7,
  },
  buffs: [{ buff: wardII, buffStacks: { value: 1, stat: undefined } }],
  name: 'Spiritbound Garb (II)',
  description:
    'Spiritbound cloth whose formation carries an intent beyond simple protection. The weaver held a specific view: that a ward should leave some trace of itself in whoever breaks it. The stitching reflects that conviction throughout. Continued refinement seems possible.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'meridianOpening',
  upgradedFrom: spiritboundGarb,
  minimumPotential: 3,
  upgradeHarmonies: spiritboundBaseHarmonies,
};

// ── Tier III (Qi Condensation) ────────────────────────────────────────────────
// The retaliation deepens. Vulnerability is joined by a dulling of the attacker's force.

const shatteredMembraneIII: Buff = {
  name: 'Shattered Membrane',
  icon: debuffIcon,
  canStack: true,
  stats: {
    vulnerability: { value: 5, stat: undefined, scaling: 'stacks' },
    weakness: { value: 2, stat: undefined, scaling: 'stacks' },
  },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
  stacks: 1,
};

const wardIII: Buff = {
  name: 'Spiritbound Ward',
  icon,
  canStack: false,
  stats: undefined,
  tooltip: 'When destroyed, inflict {buffTarget.amount} of {buffTarget.buff} to the attacker.',
  triggeredBuffEffects: [
    {
      trigger: 'guardianBroken.Spiritbound Ward',
      effects: [
        {
          kind: 'buffTarget',
          buff: shatteredMembraneIII,
          amount: { value: 6, stat: undefined, upgradeKey: 'membraneStacks' },
        },
      ],
    },
  ],
  guardianIntercept: {
    percent: { value: 20, stat: undefined, upgradeKey: 'wardPercent' },
    maxHp: { value: getFlatHealth('qiCondensation', 'Late', 4), stat: undefined },
  },
  stacks: 1,
  combatImage: {
    position: 'guardian',
    image: icon,
  },
};

export const spiritboundGarbIII: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('qiCondensation', 1.5),
  stats: {
    defense: getClothingDefense('qiCondensation', 0.5),
    barrierMitigation: 9,
  },
  buffs: [{ buff: wardIII, buffStacks: { value: 1, stat: undefined } }],
  name: 'Spiritbound Garb (III)',
  description:
    'A garb whose formation branches where simpler work would not. The patterns layer two responses into the same structure, which examiners have variously called ambitious and thorough. Continued refinement seems possible.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
  upgradedFrom: spiritboundGarbII,
  minimumPotential: 4,
  upgradeHarmonies: spiritboundBaseHarmonies,
};

// ── Tier IV (Core Formation) ──────────────────────────────────────────────────
// The wearer begins to benefit from the breaking too. Tempered Carapace hardens
// the body with the ward's spent qi.

const shatteredMembraneIV: Buff = {
  name: 'Shattered Membrane',
  icon: debuffIcon,
  canStack: true,
  stats: {
    vulnerability: { value: 5, stat: undefined, scaling: 'stacks' },
    weakness: { value: 3, stat: undefined, scaling: 'stacks' },
  },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
  stacks: 1,
};

const temperedCarapaceIV: Buff = {
  name: 'Tempered Carapace',
  icon,
  canStack: true,
  stats: {
    protection: { value: 5, stat: undefined, scaling: 'stacks' },
  },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
  stacks: 1,
};

const wardIV: Buff = {
  name: 'Spiritbound Ward',
  icon,
  canStack: false,
  stats: undefined,
  tooltip:
    'When destroyed, inflict {triggered.[0].amount} of {triggered.[0].buff} to the attacker and gain {triggered.[1].amount} of {triggered.[1].buff}.',
  triggeredBuffEffects: [
    {
      trigger: 'guardianBroken.Spiritbound Ward',
      effects: [
        {
          kind: 'buffTarget',
          buff: shatteredMembraneIV,
          amount: { value: 6, stat: undefined, upgradeKey: 'membraneStacks' },
        },
        {
          kind: 'buffSelf',
          buff: temperedCarapaceIV,
          amount: { value: 6, stat: undefined, upgradeKey: 'carapaceStacks' },
        },
      ],
    },
  ],
  guardianIntercept: {
    percent: { value: 21, stat: undefined, upgradeKey: 'wardPercent' },
    maxHp: { value: getFlatHealth('coreFormation', 'Late', 4), stat: undefined },
  },
  stacks: 1,
  combatImage: {
    position: 'guardian',
    image: icon,
  },
};

export const spiritboundGarbIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 1.5),
  stats: {
    defense: getClothingDefense('coreFormation', 0.5),
    barrierMitigation: 11,
  },
  buffs: [{ buff: wardIV, buffStacks: { value: 1, stat: undefined } }],
  name: 'Spiritbound Garb (IV)',
  description:
    'The weaver of this garb studied artefact construction before turning to cloth. The influence shows. The formation is built around redistribution rather than absorption alone, and it sends what it receives back out in two directions at once. Considered unusual work for the medium. Continued refinement seems possible.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradedFrom: spiritboundGarbIII,
  minimumPotential: 5,
  upgradeHarmonies: spiritboundCarapaceHarmonies,
};

// ── Tier V (Pillar Creation) ──────────────────────────────────────────────────
// Both effects intensify. The ward is harder to kill; the cost of killing it is steeper.

const shatteredMembraneV: Buff = {
  name: 'Shattered Membrane',
  icon: debuffIcon,
  canStack: true,
  stats: {
    vulnerability: { value: 6, stat: undefined, scaling: 'stacks' },
    weakness: { value: 4, stat: undefined, scaling: 'stacks' },
  },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
  stacks: 1,
};

const temperedCarapaceV: Buff = {
  name: 'Tempered Carapace',
  icon,
  canStack: true,
  stats: {
    protection: { value: 6, stat: undefined, scaling: 'stacks' },
  },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
  stacks: 1,
};

const wardV: Buff = {
  name: 'Spiritbound Ward',
  icon,
  canStack: false,
  stats: undefined,
  tooltip:
    'When destroyed, inflict {triggered.[0].amount} of {triggered.[0].buff} to the attacker and gain {triggered.[1].amount} of {triggered.[1].buff}.',
  triggeredBuffEffects: [
    {
      trigger: 'guardianBroken.Spiritbound Ward',
      effects: [
        {
          kind: 'buffTarget',
          buff: shatteredMembraneV,
          amount: { value: 7, stat: undefined, upgradeKey: 'membraneStacks' },
        },
        {
          kind: 'buffSelf',
          buff: temperedCarapaceV,
          amount: { value: 7, stat: undefined, upgradeKey: 'carapaceStacks' },
        },
      ],
    },
  ],
  guardianIntercept: {
    percent: { value: 24, stat: undefined, upgradeKey: 'wardPercent' },
    maxHp: { value: getFlatHealth('pillarCreation', 'Late', 4), stat: undefined },
  },
  stacks: 1,
  combatImage: {
    position: 'guardian',
    image: icon,
  },
};

export const spiritboundGarbV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.5),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    barrierMitigation: 13,
  },
  buffs: [{ buff: wardV, buffStacks: { value: 1, stat: undefined } }],
  name: 'Spiritbound Garb (V)',
  description:
    'The formation in this garment is dense enough that reading it completely takes time. Those who have studied similar pieces attribute it to different hands depending on which sect they trained in. The debate has not been settled. Continued refinement seems possible.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradedFrom: spiritboundGarbIV,
  minimumPotential: 6,
  upgradeHarmonies: spiritboundCarapaceHarmonies,
};

// ── Tier VI (Life Flourishing) ────────────────────────────────────────────────
// At full cultivation the ward's destruction is a weapon in itself. The retaliation
// is severe; the protective surge is immediate and substantial.

const shatteredMembraneVI: Buff = {
  name: 'Shattered Membrane',
  icon: debuffIcon,
  canStack: true,
  stats: {
    vulnerability: { value: 7, stat: undefined, scaling: 'stacks' },
    weakness: { value: 5, stat: undefined, scaling: 'stacks' },
  },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
  stacks: 1,
};

const temperedCarapaceVI: Buff = {
  name: 'Tempered Carapace',
  icon,
  canStack: true,
  stats: {
    protection: { value: 8, stat: undefined, scaling: 'stacks' },
  },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
  stacks: 1,
};

const wardVI: Buff = {
  name: 'Spiritbound Ward',
  icon,
  canStack: false,
  stats: undefined,
  tooltip:
    'When destroyed, inflict {triggered.[0].amount} of {triggered.[0].buff} to the attacker and gain {triggered.[1].amount} of {triggered.[1].buff}.',
  triggeredBuffEffects: [
    {
      trigger: 'guardianBroken.Spiritbound Ward',
      effects: [
        {
          kind: 'buffTarget',
          buff: shatteredMembraneVI,
          amount: { value: 8, stat: undefined, upgradeKey: 'membraneStacks' },
        },
        {
          kind: 'buffSelf',
          buff: temperedCarapaceVI,
          amount: { value: 8, stat: undefined, upgradeKey: 'carapaceStacks' },
        },
      ],
    },
  ],
  guardianIntercept: {
    percent: { value: 26, stat: undefined, upgradeKey: 'wardPercent' },
    maxHp: { value: getFlatHealth('lifeFlourishing', 'Late', 4), stat: undefined },
  },
  stacks: 1,
  combatImage: {
    position: 'guardian',
    image: icon,
  },
};

export const spiritboundGarbVI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.5),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    barrierMitigation: 15,
  },
  buffs: [{ buff: wardVI, buffStacks: { value: 1, stat: undefined } }],
  name: 'Spiritbound Garb (VI)',
  description:
    'At this density the formation has altered the cloth itself. The outer surface sits differently than ordinary weave, smooth where it should not be. Pieces like this appear rarely enough that the craft tradition behind them is difficult to trace. Most surface through inheritance or the division of estates.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradedFrom: spiritboundGarbV,
  minimumPotential: 7,
  upgradeHarmonies: spiritboundCarapaceHarmonies,
};

// ── Export ────────────────────────────────────────────────────────────────────

export const spiritboundGarbs = [
  spiritboundGarb,
  spiritboundGarbII,
  spiritboundGarbIII,
  spiritboundGarbIV,
  spiritboundGarbV,
  spiritboundGarbVI,
];
