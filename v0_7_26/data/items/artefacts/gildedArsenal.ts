import { weaponVfx } from '../../vfx/techniques/weapon';
import { ArtefactItem, ArtefactTechnique } from '../../../types/item';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import attackIcon from '../../../assets/item/artefact/techniques/icon8.png';
import buildIcon from '../../../assets/item/artefact/techniques/icon13.png';
import { flow } from '../../techniques/fist/flow';

import { dancingWeaponFlag, puppetFlag } from '../../techniques/weapon/weapon';

import icon from '../../../assets/item/artefact/GildedArsenal.png';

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

const perfectedBuild: ArtefactTechnique = {
  icon: buildIcon,
  tooltip:
    'Deal {damage.amount} and gain {[1].amount} of <name>Flow</name> for each <name>Dancing Weapon</name> or <name>Puppet</name> you control.',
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
        upgradeKey: 'flowStacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: flow,
      amount: {
        value: 1,
        stat: undefined,
        scaling: puppetFlag,
        upgradeKey: 'flowStacks',
      },
    },
  ],
};

const perfectedDescription =
  'It is said that in the days of the Azurite Empire armaments such as these were wielded by those who still followed the old ways, in their attempt to integrate with the new order enforced by their new draconian ruler. Still, it was those that embraced the duality of the old and new that truly shone, drawing upon the full might of both arts to become living arsenals on the battlefield.';

export const gildedArsenal: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [perfectedBuild, attack, attack, attack, attack, attack, attack, attack],
  name: 'Gilded Arsenal',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const gildedArsenalPlus: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [perfectedBuild, attack, attack, perfectedBuild, attack, attack, attack, attack],
  name: 'Gilded Arsenal+',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const gildedArsenalS: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    perfectedBuild,
    attack,
    perfectedBuild,
    attack,
    perfectedBuild,
    attack,
    attack,
    attack,
  ],
  name: 'Gilded Arsenal S',
  description: perfectedDescription,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    eccentricDecree: harmonyStacksStep('flowStacks', flow.name, 13),
  },
};
