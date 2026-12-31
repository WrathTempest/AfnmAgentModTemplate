import { Buff, MountItem } from '../../../types';
import { getMountSpeed } from '../../../util/getMountSpeed';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon from '../../../assets/item/mount/ancestralSarcophagus.png'; // TODO: replace with ancestral sarcophagus art
import debuffIcon from '../../../assets/item/mount/ancestralSarcophagus.png';

// Shared harmony upgrades for the incandescent tiers (II-VI). Speed, Charisma and
// Exploration are the mount's own root stats; the Burial Dread stacks inflicted on
// combat start are the unique combat effect.
const ancestralHarmonies = {
  forge: harmonyStatUpgrade('stats_speed', 'Speed'),
  resonance: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  alchemical: harmonyStacksStep('dreadStacks', 'Burial Dread', 6),
};

// ── Tier I (Body Forging) ─────────────────────────────────────────────────────

const burialDreadI: Buff = {
  name: 'Burial Dread',
  icon: debuffIcon,
  canStack: true,
  stats: {
    weakness: { value: 4, stat: undefined, scaling: 'stacks' },
  },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
  stacks: 1,
};

const presenceI: Buff = {
  name: 'Arrival of the Dead',
  icon,
  canStack: true,
  stats: undefined,
  onCombatStartEffects: [
    {
      kind: 'buffTarget',
      buff: burialDreadI,
      amount: { value: 3, stat: undefined, upgradeKey: 'dreadStacks' },
    },
  ],
  stacks: 1,
};

export const ancestralSarcophagus: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('bodyForging', 'Late', 0.85),
  charisma: getClothingCharisma('bodyForging', 0.2),
  explorationBonus: 1,
  buffs: [{ buff: presenceI, buffStacks: { value: 1, stat: undefined } }],
  name: 'Ancestral Sarcophagus',
  description:
    'Pried from the deepest chamber of the Ancestral Barrows, where eight formation chains held it suspended in death qi dense enough to press against living flesh. The stone is carved with movement arrays, stability channels, a qi binding point on the forward face. Ancient work, still functional. Older than the Nine Mountain Sect by a considerable margin. Continued refinement seems possible.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'bodyForging',
  valueTier: 0,
  customTransform: 'translate3d(-5px, 52px, 0) scale(1.05) rotate(10deg)',
};

// ── Tier II (Meridian Opening) ────────────────────────────────────────────────

const burialDreadII: Buff = {
  name: 'Burial Dread',
  icon: debuffIcon,
  canStack: true,
  stats: {
    weakness: { value: 5, stat: undefined, scaling: 'stacks' },
  },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
  stacks: 1,
};

const presenceII: Buff = {
  name: 'Arrival of the Dead',
  icon,
  canStack: true,
  stats: undefined,
  onCombatStartEffects: [
    {
      kind: 'buffTarget',
      buff: burialDreadII,
      amount: { value: 3, stat: undefined, upgradeKey: 'dreadStacks' },
    },
  ],
  stacks: 1,
};

export const ancestralSarcophagusII: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('meridianOpening', 'Late', 0.85),
  charisma: getClothingCharisma('meridianOpening', 0.2),
  explorationBonus: 1,
  buffs: [{ buff: presenceII, buffStacks: { value: 1, stat: undefined } }],
  name: 'Ancestral Sarcophagus (II)',
  description:
    'The death qi within this vessel predates any recorded cultivator death in the barrows. Whatever it contains, it was not placed there recently. Scholars who have attempted to date the qi saturation consistently arrive at numbers they find implausible, and decline to publish. Continued refinement seems possible.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'meridianOpening',
  valueTier: 0,
  upgradedFrom: ancestralSarcophagus,
  upgradeHarmonies: ancestralHarmonies,
  minimumPotential: 2,
  customTransform: 'translate3d(-5px, 52px, 0) scale(1.05) rotate(10deg)',
};

// ── Tier III (Qi Condensation) ────────────────────────────────────────────────

const burialDreadIII: Buff = {
  name: 'Burial Dread',
  icon: debuffIcon,
  canStack: true,
  stats: {
    weakness: { value: 5, stat: undefined, scaling: 'stacks' },
    vulnerability: { value: 3, stat: undefined, scaling: 'stacks' },
  },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
  stacks: 1,
};

const presenceIII: Buff = {
  name: 'Arrival of the Dead',
  icon,
  canStack: true,
  stats: undefined,
  onCombatStartEffects: [
    {
      kind: 'buffTarget',
      buff: burialDreadIII,
      amount: { value: 3, stat: undefined, upgradeKey: 'dreadStacks' },
    },
  ],
  stacks: 1,
};

export const ancestralSarcophagusIII: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('qiCondensation', 'Late', 0.85),
  charisma: getClothingCharisma('qiCondensation', 0.2),
  explorationBonus: 1,
  buffs: [{ buff: presenceIII, buffStacks: { value: 1, stat: undefined } }],
  name: 'Ancestral Sarcophagus (III)',
  description:
    "The formation channels in the stone are cut in a style that matches no living school's records. The closest analogue is in a fragment of pre-Gian architectural notation, but the comparison requires assuming a continuous tradition spanning at least eight thousand years. The alternative is that whoever built this arrived somewhere no one else has, working from nothing. Continued refinement seems possible.",
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
  valueTier: 0,
  upgradedFrom: ancestralSarcophagusII,
  upgradeHarmonies: ancestralHarmonies,
  minimumPotential: 3,
  customTransform: 'translate3d(-5px, 52px, 0) scale(1.05) rotate(10deg)',
};

// ── Tier IV (Core Formation) ──────────────────────────────────────────────────

const burialDreadIV: Buff = {
  name: 'Burial Dread',
  icon: debuffIcon,
  canStack: true,
  stats: {
    weakness: { value: 5, stat: undefined, scaling: 'stacks' },
    vulnerability: { value: 4, stat: undefined, scaling: 'stacks' },
  },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
  stacks: 1,
};

const presenceIV: Buff = {
  name: 'Arrival of the Dead',
  icon,
  canStack: true,
  stats: undefined,
  onCombatStartEffects: [
    {
      kind: 'buffTarget',
      buff: burialDreadIV,
      amount: { value: 3, stat: undefined, upgradeKey: 'dreadStacks' },
    },
  ],
  stacks: 1,
};

export const ancestralSarcophagusIV: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('coreFormation', 'Late', 0.85),
  charisma: getClothingCharisma('coreFormation', 0.2),
  explorationBonus: 2,
  buffs: [{ buff: presenceIV, buffStacks: { value: 1, stat: undefined } }],
  name: 'Ancestral Sarcophagus (IV)',
  description:
    'The movement arrays built into the stone were designed to carry this vessel across any surface without contact. The people who built them had somewhere specific in mind. The barrows were not the destination, the chains suggest it was stopped there, not stored. Continued refinement seems possible.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  valueTier: 0,
  upgradedFrom: ancestralSarcophagusIII,
  upgradeHarmonies: ancestralHarmonies,
  minimumPotential: 4,
  customTransform: 'translate3d(-5px, 52px, 0) scale(1.05) rotate(10deg)',
};

// ── Tier V (Pillar Creation) ──────────────────────────────────────────────────

const burialDreadV: Buff = {
  name: 'Burial Dread',
  icon: debuffIcon,
  canStack: true,
  stats: {
    weakness: { value: 5, stat: undefined, scaling: 'stacks' },
    vulnerability: { value: 5, stat: undefined, scaling: 'stacks' },
  },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
  stacks: 1,
};

const presenceV: Buff = {
  name: 'Arrival of the Dead',
  icon,
  canStack: true,
  stats: undefined,
  onCombatStartEffects: [
    {
      kind: 'buffTarget',
      buff: burialDreadV,
      amount: { value: 3, stat: undefined, upgradeKey: 'dreadStacks' },
    },
  ],
  stacks: 1,
};

export const ancestralSarcophagusV: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('pillarCreation', 'Late', 0.85),
  charisma: getClothingCharisma('pillarCreation', 0.2),
  explorationBonus: 2,
  buffs: [{ buff: presenceV, buffStacks: { value: 1, stat: undefined } }],
  name: 'Ancestral Sarcophagus (V)',
  description:
    "Cross-referencing the barrows' construction method with known historical records places the original builders in the era before the Gian Ascension, possibly well before. The vessel was not the only thing they sealed there. It was the only thing still sealed when the barrows were found. Continued refinement seems possible.",
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  valueTier: 0,
  upgradedFrom: ancestralSarcophagusIV,
  upgradeHarmonies: ancestralHarmonies,
  minimumPotential: 5,
  customTransform: 'translate3d(-5px, 52px, 0) scale(1.05) rotate(10deg)',
};

// ── Tier VI (Life Flourishing) ────────────────────────────────────────────────

const burialDreadVI: Buff = {
  name: 'Burial Dread',
  icon: debuffIcon,
  canStack: true,
  stats: {
    weakness: { value: 6, stat: undefined, scaling: 'stacks' },
    vulnerability: { value: 5, stat: undefined, scaling: 'stacks' },
  },
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
  stacks: 1,
};

const presenceVI: Buff = {
  name: 'Arrival of the Dead',
  icon,
  canStack: true,
  stats: undefined,
  onCombatStartEffects: [
    {
      kind: 'buffTarget',
      buff: burialDreadVI,
      amount: { value: 3, stat: undefined, upgradeKey: 'dreadStacks' },
    },
  ],
  stacks: 1,
};

export const ancestralSarcophagusVI: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('lifeFlourishing', 'Late', 0.85),
  charisma: getClothingCharisma('lifeFlourishing', 0.2),
  explorationBonus: 3,
  buffs: [{ buff: presenceVI, buffStacks: { value: 1, stat: undefined } }],
  name: 'Ancestral Sarcophagus (VI)',
  description:
    'At this refinement the formation has grown beyond what the original stonework was built to hold. The vessel was sealed in chains, in the dark, surrounded by the restless dead, for reasons no surviving record explains. It is out now. Whatever was meant to keep it there clearly had an opinion about that.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  valueTier: 0,
  upgradedFrom: ancestralSarcophagusV,
  upgradeHarmonies: ancestralHarmonies,
  minimumPotential: 6,
  customTransform: 'translate3d(-5px, 52px, 0) scale(1.05) rotate(10deg)',
};

// ── Export ────────────────────────────────────────────────────────────────────

export const ancestralSarcophagi = [
  ancestralSarcophagus,
  ancestralSarcophagusII,
  ancestralSarcophagusIII,
  ancestralSarcophagusIV,
  ancestralSarcophagusV,
  ancestralSarcophagusVI,
];
