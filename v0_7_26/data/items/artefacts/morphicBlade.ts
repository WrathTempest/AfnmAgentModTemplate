import { weaponVfx } from '../../vfx/techniques/weapon';
import { ArtefactItem, ArtefactTechnique } from '../../../types/item';

import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { dancingWeaponFlag } from '../../techniques/weapon/weapon';

import techniqueIcon from '../../../assets/item/artefact/techniques/icon2.png';

import icon from '../../../assets/item/artefact/morphicBlade.png';
import { proteanBlade, proteanBladePlus, proteanBladeS } from './proteanBlade';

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

export const morphicBlade: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    arsenalStrike,
    arsenalStrike,
    arsenalStrike,
    arsenalStrike,
    arsenalStrike,
    arsenalStrike,
  ],
  name: 'Morphic Blade',
  description:
    'A blade formed from the eminently adaptable flux harvested from an Arsenal Dynamo. Absorbing the capabilities of all other weapons the user controls, it quickly shifts to a dazzling array of forms that overwhelm any foe.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const morphicBladePlus: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    arsenalStrikePlus,
    arsenalStrikePlus,
    arsenalStrikePlus,
    arsenalStrikePlus,
    arsenalStrikePlus,
    arsenalStrikePlus,
  ],
  name: 'Morphic Blade+',
  description:
    'A blade formed from the eminently adaptable flux harvested from an Arsenal Dynamo. Absorbing the capabilities of all other weapons the user controls, it quickly shifts to a dazzling array of forms that overwhelm any foe.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const morphicBladeS: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    arsenalStrikeS,
    arsenalStrikeS,
    arsenalStrikeS,
    arsenalStrikeS,
    arsenalStrikeS,
    arsenalStrikeS,
  ],
  name: 'Morphic Blade S',
  description:
    'A blade formed from the eminently adaptable flux harvested from an Arsenal Dynamo. Absorbing the capabilities of all other weapons the user controls, it quickly shifts to a dazzling array of forms that overwhelm any foe.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('damage', 'Artefact Technique Damage', { threshold: 3 }),
  },
};

export const morphicBladeUV: ArtefactItem = {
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
  ],
  name: 'Morphic Blade U (V)',
  description:
    'A blade formed from the eminently adaptable flux harvested from an Arsenal Dynamo. Absorbing the capabilities of all other weapons the user controls, it quickly shifts to a dazzling array of forms that overwhelm any foe.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: morphicBladeS,
  upgradeHarmonies: morphicBladeS.upgradeHarmonies,
};

export const morphicBlades = [
  morphicBlade,
  morphicBladePlus,
  morphicBladeS,
  morphicBladeUV,
  proteanBlade,
  proteanBladePlus,
  proteanBladeS,
];
