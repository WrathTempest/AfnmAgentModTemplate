import { weaponVfx } from '../../vfx/techniques/weapon';
import strikeIcon from '../../../assets/item/artefact/techniques/icon10.png';
import { ArtefactItem, ArtefactTechnique } from '../../../types/item';

import icon from '../../../assets/item/artefact/nineMountainHammer.png';

const strike: ArtefactTechnique = {
  icon: strikeIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'artefactpower',
      },
    },
  ],
};

export const nineMountainHammer: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [strike, strike, strike, strike, strike],
  name: 'Nine Mountain Hammer',
  description:
    'This hammer, forged by the those aspiring to become inner disciples of the sect as part of the admittance examination, is afterwards resold in the favour exchange. Powerful qi resides within it, allowing this weapon to strike down all who would dare challenge the wielder.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
  valueTier: 2,
};

export const nineMountainHammerPlus: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [strike, strike, strike, strike, strike, strike],
  name: 'Nine Mountain Hammer+',
  description:
    'This hammer, forged by the those aspiring to become inner disciples of the sect as part of the admittance examination, is afterwards resold in the favour exchange. Powerful qi resides within it, allowing this weapon to strike down all who would dare challenge the wielder.',
  icon: icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
  valueTier: 2,
};
