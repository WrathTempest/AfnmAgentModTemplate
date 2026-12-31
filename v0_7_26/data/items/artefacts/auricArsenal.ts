import { weaponVfx } from '../../vfx/techniques/weapon';
import { ArtefactItem, ArtefactTechnique } from '../../../types/item';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import attackIcon from '../../../assets/item/artefact/techniques/icon8.png';
import buildIcon from '../../../assets/item/artefact/techniques/icon13.png';
import { flow } from '../../techniques/fist/flow';

import { dancingWeaponFlag } from '../../techniques/weapon/weapon';

import icon from '../../../assets/item/artefact/auricArsenal.png';
import { gildedArsenal, gildedArsenalPlus, gildedArsenalS } from './gildedArsenal';

const attack: ArtefactTechnique = {
  icon: attackIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
  ],
};

const build: ArtefactTechnique = {
  icon: buildIcon,
  tooltip:
    'Deal {damage.amount} and gain {[1].amount} of Flow for each Dancing Weapon you control.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.45,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'buffSelf',
      buff: flow,
      amount: {
        value: 1,
        stat: undefined,
        scaling: dancingWeaponFlag,
        upgradeKey: 'stacks',
      },
    },
  ],
};

export const auricArsenal: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [build, attack, attack, attack, attack, attack],
  name: 'Auric Arsenal',
  description:
    'It is said that in the days of the Azurite Empire armaments such as these were wielded by those who still followed the old ways, in their attempt to integrate with the new order enforced by their new draconian ruler.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const auricArsenalPlus: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [build, attack, attack, build, attack, attack],
  name: 'Auric Arsenal+',
  description:
    'It is said that in the days of the Azurite Empire armaments such as these were wielded by those who still followed the old ways, in their attempt to integrate with the new order enforced by their new draconian ruler.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const auricArsenalS: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [build, attack, build, attack, build, attack],
  name: 'Auric Arsenal S',
  description:
    'It is said that in the days of the Azurite Empire armaments such as these were wielded by those who still followed the old ways, in their attempt to integrate with the new order enforced by their new draconian ruler.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    inscription: harmonyStacksStep('stacks', 'Flow', 13, {
        tooltip:
          'Increase <name>Flow</name> granted per <name>Dancing Weapon</name> by <num>{change}</num>',
      }),
    forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
  },
};

export const auricArsenalUV: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [build, attack, build, attack, build, attack, build],
  name: 'Auric Arsenal U (V)',
  description:
    'It is said that in the days of the Azurite Empire armaments such as these were wielded by those who still followed the old ways, in their attempt to integrate with the new order enforced by their new draconian ruler.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: auricArsenalS,
  upgradeHarmonies: auricArsenalS.upgradeHarmonies,
};

export const auricArsenals = [
  auricArsenal,
  auricArsenalPlus,
  auricArsenalS,
  auricArsenalUV,
  gildedArsenal,
  gildedArsenalPlus,
  gildedArsenalS,
];
