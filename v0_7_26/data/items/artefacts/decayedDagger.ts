import { weaponVfx } from '../../vfx/techniques/weapon';
import { ArtefactItem, ArtefactTechnique } from '../../../types/item';
import { ItemHarmonyUpgrade, RecipeHarmonyType } from '../../../types';
import { Buff } from '../../../types/buff';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/artefact/decayingDagger.png';

const drainHarmonies: Partial<Record<RecipeHarmonyType, ItemHarmonyUpgrade>> = {
  forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
  alchemical: harmonyStatUpgrade('heal', 'Artefact Technique Healing'),
};

const vitalityHarmonies: Partial<Record<RecipeHarmonyType, ItemHarmonyUpgrade>> = {
  ...drainHarmonies,
  resonance: harmonyStacksStep('vitalityStacks', 'Stolen Vitality', 13),
};
import refinedIcon from '../../../assets/item/artefact/refinedDagger.png';
import refineII from '../../../assets/item/artefact/refinedBladeII.png';
import refineIII from '../../../assets/item/artefact/refinedBladeIII.png';
import refineIV from '../../../assets/item/artefact/refinedBladeIV.png';
import refineV from '../../../assets/item/artefact/refinedBladeV.png';
import refineVI from '../../../assets/item/artefact/refinedBladeVI.png';
import technique from '../../../assets/item/artefact/techniques/icon5.png';
import drainIcon from '../../../assets/item/artefact/techniques/icon1.png';
import bloodBuffIcon from '../../../assets/monster/techniques/buff4.png';

const damageTechnique: ArtefactTechnique = {
  icon: technique,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.275,
        stat: 'artefactpower',
      },
    },
  ],
};

export const decayedDagger: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  name: 'Decayed Dagger',
  description:
    'A corroded blade pulled from an unmarked grave, its edge dulled by centuries underground. Faint spiritual energy still clings to the metal, stubborn as rust, and three characters carved into the hilt have worn too thin to read. With a practiced hand, restoration may be possible.',
  icon: icon,
  stacks: 1,
  rarity: 'mundane',
  realm: 'mundane',
  techniques: [damageTechnique, damageTechnique, damageTechnique],
  valueTier: 0,
};

const sanguineDrainI: ArtefactTechnique = {
  icon: drainIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.28,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'heal',
      amount: {
        value: 0.08,
        stat: 'artefactpower',
        upgradeKey: 'heal',
      },
    },
  ],
};

export const refinedDagger: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  name: 'Refined Dagger',
  description:
    'An ancient blade with strange channels running through the steel, barely visible until it draws blood. Then they pulse, warm and hungry, and each wound dealt seems to invigorate rather than tire. The design is deliberate. Continued refinement seems possible.',
  icon: refinedIcon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'bodyForging',
  techniques: [sanguineDrainI, sanguineDrainI, sanguineDrainI],
  upgradedFrom: decayedDagger,
  valueTier: 0,
  minimumPotential: 2,
  upgradeHarmonies: drainHarmonies,
};

const sanguineDrainII: ArtefactTechnique = {
  icon: drainIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'heal',
      amount: {
        value: 0.1,
        stat: 'artefactpower',
        upgradeKey: 'heal',
      },
    },
  ],
};

export const refinedDaggerII: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  name: 'Refined Dagger (II)',
  description:
    'An ancient blade laced with vein-like channels that glow whenever it tastes blood. Each strike leaves the target pale and sluggish while the wielder feels their own strength returning. The forger wanted more than blood, it seems. They wanted what blood carries. Continued refinement seems possible.',
  icon: refineII,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'meridianOpening',
  techniques: [sanguineDrainII, sanguineDrainII, sanguineDrainII, sanguineDrainII],
  upgradedFrom: refinedDagger,
  valueTier: 0,
  minimumPotential: 3,
  upgradeHarmonies: drainHarmonies,
};

const bloodEssenceIII: Buff = {
  name: 'Stolen Vitality',
  icon: bloodBuffIcon,
  canStack: true,
  maxStacks: 6,
  stats: {
    healingBoost: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const bloodEssenceApplicationIII: ArtefactTechnique = {
  icon: bloodBuffIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: bloodEssenceIII,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'vitalityStacks',
      },
    },
  ],
};

const sanguineDrainIII: ArtefactTechnique = {
  icon: drainIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.32,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'heal',
      amount: {
        value: 0.11,
        stat: 'artefactpower',
        upgradeKey: 'heal',
      },
    },
  ],
};

export const refinedDaggerIII: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  name: 'Refined Dagger (III)',
  description:
    'An ancient blade that never stains. Blood drawn vanishes into its channels before it can drip, and the more the dagger drinks, the more vitality it returns. This was forged using theories derived before alchemy offered another path, when disciples of the First Progenitor still sought power through darker means. Continued refinement seems possible.',
  icon: refineIII,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
  techniques: [
    bloodEssenceApplicationIII,
    sanguineDrainIII,
    sanguineDrainIII,
    sanguineDrainIII,
    sanguineDrainIII,
  ],
  upgradedFrom: refinedDaggerII,
  valueTier: 0,
  minimumPotential: 4,
  upgradeHarmonies: vitalityHarmonies,
};

const bloodEssenceIV: Buff = {
  name: 'Stolen Vitality',
  icon: bloodBuffIcon,
  canStack: true,
  maxStacks: 8,
  stats: {
    healingBoost: {
      value: 4,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const bloodEssenceApplicationIV: ArtefactTechnique = {
  icon: bloodBuffIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: bloodEssenceIV,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'vitalityStacks',
      },
    },
  ],
};

const sanguineDrainIV: ArtefactTechnique = {
  icon: drainIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.33,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'heal',
      amount: {
        value: 0.12,
        stat: 'artefactpower',
        upgradeKey: 'heal',
      },
    },
  ],
};

export const refinedDaggerIV: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  name: 'Refined Dagger (IV)',
  description:
    'An ancient blade that drinks deeply from every wound it inflicts. The more it takes, the more it returns to its wielder, a hunger that grows stronger with each strike. Its forger must have feared the void greatly to craft something so desperate to preserve life. Continued refinement seems possible.',
  icon: refineIV,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  techniques: [
    bloodEssenceApplicationIV,
    sanguineDrainIV,
    sanguineDrainIV,
    sanguineDrainIV,
    sanguineDrainIV,
    sanguineDrainIV,
  ],
  upgradedFrom: refinedDaggerIII,
  valueTier: 0,
  minimumPotential: 5,
  upgradeHarmonies: vitalityHarmonies,
};

const bloodEssenceV: Buff = {
  name: 'Stolen Vitality',
  icon: bloodBuffIcon,
  canStack: true,
  maxStacks: 10,
  stats: {
    healingBoost: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
    },
    overheal: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const bloodEssenceApplicationV: ArtefactTechnique = {
  icon: bloodBuffIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: bloodEssenceV,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'vitalityStacks',
      },
    },
  ],
};

const sanguineDrainV: ArtefactTechnique = {
  icon: drainIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.34,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'heal',
      amount: {
        value: 0.13,
        stat: 'artefactpower',
        upgradeKey: 'heal',
      },
    },
  ],
};

export const refinedDaggerV: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  name: 'Refined Dagger (V)',
  description:
    'An ancient blade that has begun to synchronize with its wielder, their vitality flowing together until the line between them blurs. The dagger hungers, and increasingly, so does the hand that holds it. The same craving. The same need to take what others possess. Continued refinement seems possible.',
  icon: refineV,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  techniques: [
    bloodEssenceApplicationV,
    sanguineDrainV,
    sanguineDrainV,
    sanguineDrainV,
    sanguineDrainV,
    sanguineDrainV,
    sanguineDrainV,
  ],
  upgradedFrom: refinedDaggerIV,
  valueTier: 0,
  minimumPotential: 6,
  upgradeHarmonies: vitalityHarmonies,
};

const bloodEssenceVI: Buff = {
  name: 'Stolen Vitality',
  icon: bloodBuffIcon,
  canStack: true,
  maxStacks: 12,
  stats: {
    healingBoost: {
      value: 6,
      stat: undefined,
      scaling: 'stacks',
    },
    overheal: {
      value: 4,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const bloodEssenceApplicationVI: ArtefactTechnique = {
  icon: bloodBuffIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: bloodEssenceVI,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'vitalityStacks',
      },
    },
  ],
};

const sanguineDrainVI: ArtefactTechnique = {
  icon: drainIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.35,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'heal',
      amount: {
        value: 0.14,
        stat: 'artefactpower',
        upgradeKey: 'heal',
      },
    },
  ],
};

export const refinedDaggerVI: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  name: 'Refined Dagger (VI)',
  description:
    'An ancient blade that draws more than blood, pulling at the vital essence that separates the living from the dead. The three characters carved into its hilt spell a name lost to history: a cultivator who sought immortality through consumption, before the sects condemned such paths and buried his heresy with him.',
  icon: refineVI,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  techniques: [
    bloodEssenceApplicationVI,
    sanguineDrainVI,
    sanguineDrainVI,
    sanguineDrainVI,
    sanguineDrainVI,
    sanguineDrainVI,
    sanguineDrainVI,
    sanguineDrainVI,
  ],
  upgradedFrom: refinedDaggerV,
  valueTier: 0,
  minimumPotential: 7,
  upgradeHarmonies: vitalityHarmonies,
};

export const decayedDaggers = [
  decayedDagger,
  refinedDagger,
  refinedDaggerII,
  refinedDaggerIII,
  refinedDaggerIV,
  refinedDaggerV,
  refinedDaggerVI,
];
