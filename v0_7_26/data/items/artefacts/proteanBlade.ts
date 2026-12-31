import { weaponVfx } from '../../vfx/techniques/weapon';
import { ArtefactItem, ArtefactTechnique } from '../../../types/item';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import { dancingWeaponFlag, metalFragment } from '../../techniques/weapon/weapon';

import techniqueIcon from '../../../assets/item/artefact/techniques/icon2.png';

import icon from '../../../assets/item/artefact/ProteanBlade.png';
import { Buff } from '../../../types';

const arsenalStrike: ArtefactTechnique = {
  icon: techniqueIcon,
  tooltip: 'Deal {damage.amount} damage for each <name>Dancing Weapon</name> you control.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.25,
        stat: 'artefactpower',
        scaling: dancingWeaponFlag,
      },
    },
  ],
};

const arsenalStrikePlus: ArtefactTechnique = {
  icon: techniqueIcon,
  tooltip: 'Deal {damage.amount} damage for each <name>Dancing Weapon</name> you control.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'artefactpower',
        scaling: dancingWeaponFlag,
      },
    },
  ],
};

const arsenalStrikeS: ArtefactTechnique = {
  icon: techniqueIcon,
  tooltip: 'Deal {damage.amount} damage for each <name>Dancing Weapon</name> you control.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.35,
        stat: 'artefactpower',
        scaling: dancingWeaponFlag,
        upgradeKey: 'damage',
      },
    },
  ],
};

const proteanBladeBuff: Buff = {
  name: 'Protean Blade',
  icon,
  canStack: false,
  stats: undefined,
  tooltip: `Before each technique, gain {[0].amount} of <name>${metalFragment.name}</name> per <name>Dancing Weapon</name> you control.`,
  beforeTechniqueEffects: [
    {
      kind: 'buffSelf',
      buff: metalFragment,
      amount: {
        value: 1,
        stat: undefined,
        scaling: dancingWeaponFlag,
        upgradeKey: 'metalStacks',
      },
    },
  ],
  stacks: 1,
};

const proteanBladeDescription =
  'The formation of this blade was a breakthrough in the understanding of school-attuned materials. Why exactly the Arsenal Dynamo of all creatures was twisted in this way is unknown, but the resulting weaponry that could be forged was undeniably powerful. Few other attuned creatures have been found, despite all containing fragments of school-shards within their cores. The search for another is ever-present, and the discovery of one would likely lead to an entire new branch of artefacts with similarly unique properties.';

export const proteanBlade: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    arsenalStrike,
    arsenalStrike,
    arsenalStrike,
    arsenalStrike,
    arsenalStrike,
    arsenalStrike,
    arsenalStrike,
    arsenalStrike,
  ],
  buffs: [{ buff: proteanBladeBuff, buffStacks: { value: 1, stat: undefined } }],
  name: 'Protean Blade',
  description: proteanBladeDescription,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const proteanBladePlus: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    arsenalStrikePlus,
    arsenalStrikePlus,
    arsenalStrikePlus,
    arsenalStrikePlus,
    arsenalStrikePlus,
    arsenalStrikePlus,
    arsenalStrikePlus,
    arsenalStrikePlus,
  ],
  buffs: [{ buff: proteanBladeBuff, buffStacks: { value: 1, stat: undefined } }],
  name: 'Protean Blade+',
  description: proteanBladeDescription,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const proteanBladeS: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    arsenalStrikeS,
    arsenalStrikeS,
    arsenalStrikeS,
    arsenalStrikeS,
    arsenalStrikeS,
    arsenalStrikeS,
    arsenalStrikeS,
    arsenalStrikeS,
  ],
  buffs: [{ buff: proteanBladeBuff, buffStacks: { value: 1, stat: undefined } }],
  name: 'Protean Blade S',
  description: proteanBladeDescription,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    resonance: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    enhancingEcho: harmonyStacksStep('metalStacks', metalFragment.name, 13),
  },
};
