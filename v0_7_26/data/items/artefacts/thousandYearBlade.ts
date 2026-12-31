import { weaponVfx } from '../../vfx/techniques/weapon';
import { ArtefactItem, ArtefactTechnique } from '../../../types/item';

import icon from '../../../assets/item/artefact/thousandYearBlade.png';

import cutIcon from '../../../assets/item/artefact/techniques/icon5.png';
import sliceIcon from '../../../assets/item/artefact/techniques/icon8.png';

const cut: ArtefactTechnique = {
  icon: cutIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.55,
        stat: 'artefactpower',
      },
    },
  ],
};

const slice: ArtefactTechnique = {
  icon: sliceIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.7,
        stat: 'artefactpower',
      },
    },
  ],
};

export const thousandYearBlade: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [cut, cut, slice, slice],
  name: 'Thousand Year Blade',
  description:
    'An artefact forged from the reclaimed remains of ancient artefacts, recovered from the depths of the Yinying Mine. A thousand years of qi are encased within, giving it an almost unrivalled power.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
};

export const hundredYearBlade: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [cut, cut, cut, cut],
  name: 'Hundred Year Blade',
  description:
    'An artefact forged from the reclaimed remains of ancient artefacts, recovered from the depths of the Yinying Mine. A hundred years of qi are encased within, giving it an almost unrivalled power.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};
