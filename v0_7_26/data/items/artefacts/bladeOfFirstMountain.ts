import { weaponVfx } from '../../vfx/techniques/weapon';
import { ArtefactItem, ArtefactTechnique } from '../../../types/item';

import icon from '../../../assets/item/artefact/bladeOfFirstMountain.png';
import cutIcon from '../../../assets/item/artefact/techniques/icon5.png';

const cut: ArtefactTechnique = {
  icon: cutIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.265,
        stat: 'artefactpower',
      },
    },
  ],
};

export const bladeOfFirstMountain: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [cut, cut, cut],
  name: 'Blade of First Mountain',
  description:
    'An artefact forged in great numbers by Forgelord, in his time residing in the workshops on the First Mountain.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'bodyForging',
};

export const bladeOfFirstMountainPlus: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [cut, cut, cut, cut],
  name: 'Blade of First Mountain+',
  description:
    'An artefact forged in great numbers by Forgelord, in his time residing in the workshops on the First Mountain.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};
