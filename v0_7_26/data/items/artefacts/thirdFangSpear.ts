import { weaponVfx } from '../../vfx/techniques/weapon';
import { ArtefactItem, ArtefactTechnique } from '../../../types';

import attackIcon from '../../../assets/item/artefact/techniques/icon8.png';
import consumeIcon from '../../../assets/item/artefact/techniques/icon9.png';

import { qiVial } from '../../techniques/none/immortalFang/qiVial';

import icon from '../../../assets/item/artefact/thirdFangSpear.png';

const piercerTheBreaker: ArtefactTechnique = {
  icon: attackIcon,
  tooltip:
    'If you have at least <num>2</num> stacks of <name>Qi Vial</name>, then deal {damage.amount} damage.',
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: qiVial,
        count: 2,
        mode: 'more',
      },
      amount: {
        value: 0.5,
        stat: 'artefactpower',
      },
    },
  ],
};

const piercerTheBreakerPlus: ArtefactTechnique = {
  icon: attackIcon,
  tooltip:
    'If you have at least <num>2</num> stacks of <name>Qi Vial</name>, then deal {damage.amount} damage.',
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: qiVial,
        count: 2,
        mode: 'more',
      },
      amount: {
        value: 0.7,
        stat: 'artefactpower',
      },
    },
  ],
};

const breakerDetonation: ArtefactTechnique = {
  icon: consumeIcon,
  tooltip:
    'If you have at least <num>2</num> stacks of <name>Qi Vial</name>, then consume <num>2</num> and deal {damage.amount} damage.',
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: qiVial,
        count: 2,
        mode: 'more',
      },
      amount: {
        value: 0.7,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'buff',
        buff: qiVial,
        count: 2,
        mode: 'more',
      },
      buff: qiVial,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const breakerDetonationPlus: ArtefactTechnique = {
  icon: consumeIcon,
  tooltip:
    'If you have at least <num>2</num> stacks of <name>Qi Vial</name>, then consume <num>2</num> and deal {damage.amount} damage.',
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: qiVial,
        count: 2,
        mode: 'more',
      },
      amount: {
        value: 0.98,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'buff',
        buff: qiVial,
        count: 2,
        mode: 'more',
      },
      buff: qiVial,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

export const thirdFangSpear: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    piercerTheBreaker,
    piercerTheBreaker,
    piercerTheBreaker,
    piercerTheBreaker,
    breakerDetonation,
  ],
  name: 'Third Fang Spear',
  description:
    "This spear, made in the image of Bai Yueying's very own weapon, runs on the condensed qi contained with qi vials. With an explosive force and unparalleled piercing ability, it can cut through even the toughest of Realmbreakers and prevent the catastrophe of their ascension.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const thirdFangSpearPlus: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [
    piercerTheBreakerPlus,
    piercerTheBreakerPlus,
    piercerTheBreakerPlus,
    piercerTheBreakerPlus,
    breakerDetonationPlus,
  ],
  name: 'Third Fang Spear+',
  description:
    "This spear, made in the image of Bai Yueying's very own weapon, runs on the condensed qi contained with qi vials. With an explosive force and unparalleled piercing ability, it can cut through even the toughest of Realmbreakers and prevent the catastrophe of their ascension.",
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'qiCondensation',
};

export const thirdFangSpears = [thirdFangSpear, thirdFangSpearPlus];
