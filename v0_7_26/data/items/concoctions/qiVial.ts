import { CombatItem } from '../../../types';
import { qiVial } from '../../techniques/none/immortalFang/qiVial';

import icon from '../../../assets/item/concoction/qiVial.png';

export const qiVialIII: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: qiVial,
      amount: {
        value: 2,
        stat: undefined,
        isItem: true,
      },
    },
  ],
  name: 'Qi Vial (III)',
  description:
    'A concentrated vial of qi, designed to be expended in a single burst by the techniques of the Immortal Fang. Long sought after as an alternative to the traditional techniques wielded by cultivator and beast alike, this discovery allowed the Immortal Fang to combat the steady rise in spirit beasts, as even the lowliest of cultivators could now unleash devastating destruction.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const qiVialIV: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: qiVial,
      amount: {
        value: 4,
        stat: undefined,
      },
    },
  ],
  name: 'Qi Vial (IV)',
  description:
    'A concentrated vial of qi, designed to be expended in a single burst by the techniques of the Immortal Fang. Long sought after as an alternative to the traditional techniques wielded by cultivator and beast alike, this discovery allowed the Immortal Fang to combat the steady rise in spirit beasts, as even the lowliest of cultivators could now unleash devastating destruction.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const qiVialV: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: qiVial,
      amount: {
        value: 6,
        stat: undefined,
      },
    },
  ],
  name: 'Qi Vial (V)',
  description:
    'A concentrated vial of qi, designed to be expended in a single burst by the techniques of the Immortal Fang. Long sought after as an alternative to the traditional techniques wielded by cultivator and beast alike, this discovery allowed the Immortal Fang to combat the steady rise in spirit beasts, as even the lowliest of cultivators could now unleash devastating destruction.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};

export const qiVialVI: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: qiVial,
      amount: {
        value: 8,
        stat: undefined,
      },
    },
  ],
  name: 'Qi Vial (VI)',
  description:
    'A thumb-length crystal vial held inside a black metal sleeve. The blue-white qi within presses hard enough against the stopper to make the glass tremble. Breaking the seal releases eight measured charges for Immortal Fang techniques.',
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'lifeFlourishing',
};

export const qiVials = [qiVialIII, qiVialIV, qiVialV, qiVialVI];
