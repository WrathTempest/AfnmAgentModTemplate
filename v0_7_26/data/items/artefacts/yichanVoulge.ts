import { ArtefactItem, ArtefactTechnique } from '../../../types/item';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/artefact/yichanVoulge.png';

import cutIcon from '../../../assets/item/artefact/techniques/icon5.png';
import sliceIcon from '../../../assets/item/artefact/techniques/icon8.png';

const cut: ArtefactTechnique = {
  icon: cutIcon,
  tooltip: 'Deal up to {damage.amount} damage, with maximum damage when your health is full.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.7,
        stat: 'artefactpower',
        eqn: 'hp/maxhp',
      },
    },
  ],
};

const cutPlus: ArtefactTechnique = {
  icon: sliceIcon,
  tooltip: 'Deal up to {damage.amount} damage, with maximum damage when your health is full.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'artefactpower',
        eqn: 'hp/maxhp',
      },
    },
  ],
};

const cutS: ArtefactTechnique = {
  icon: sliceIcon,
  tooltip: 'Deal up to {damage.amount} damage, with maximum damage when your health is full.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.3,
        stat: 'artefactpower',
        eqn: 'hp/maxhp',
        upgradeKey: 'damage',
      },
    },
  ],
};

export const yichanVoulge: ArtefactItem = {
  kind: 'artefact',
  techniques: [cut, cut, cut, cut, cut, cut, cut],
  name: 'Yichan Voulge',
  description:
    'The signature weapon of the Yichan Dervishes, this double-bladed spear is often spun around the wielders body, creating a mesmerizing whirlwind of death. The difficulty of such a display, however, requires the user to be in peak condition, meaning that the deadly performance can quickly fade into nothingness.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const yichanVoulgePlus: ArtefactItem = {
  kind: 'artefact',
  techniques: [cutPlus, cutPlus, cutPlus, cutPlus, cutPlus, cutPlus, cutPlus],
  name: 'Yichan Voulge+',
  description:
    'The signature weapon of the Yichan Dervishes, this double-bladed spear is often spun around the wielders body, creating a mesmerizing whirlwind of death. The difficulty of such a display, however, requires the user to be in peak condition, meaning that the deadly performance can quickly fade into nothingness.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const yichanVoulgeS: ArtefactItem = {
  kind: 'artefact',
  techniques: [cutS, cutS, cutS, cutS, cutS, cutS, cutS],
  name: 'Yichan Voulge S',
  description:
    'The signature weapon of the Yichan Dervishes, this double-bladed spear is often spun around the wielders body, creating a mesmerizing whirlwind of death. The difficulty of such a display, however, requires the user to be in peak condition, meaning that the deadly performance can quickly fade into nothingness.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
  },
};

export const yichanVoulgeUVI: ArtefactItem = {
  kind: 'artefact',
  techniques: [cutS, cutS, cutS, cutS, cutS, cutS, cutS, cutS],
  name: 'Yichan Voulge U (VI)',
  description:
    'The signature weapon of the Yichan Dervishes, this double-bladed spear is often spun around the wielders body, creating a mesmerizing whirlwind of death. The difficulty of such a display, however, requires the user to be in peak condition, meaning that the deadly performance can quickly fade into nothingness.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: yichanVoulgeS,
  upgradeHarmonies: yichanVoulgeS.upgradeHarmonies,
};

export const yichanVoulges = [yichanVoulge, yichanVoulgePlus, yichanVoulgeS, yichanVoulgeUVI];
