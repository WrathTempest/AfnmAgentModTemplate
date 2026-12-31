import { fragrantVfx } from '../../vfx/techniques/fragrant';
import { ArtefactItem, ArtefactTechnique } from '../../../types/item';

import buffIcon from '../../../assets/item/artefact/techniques/icon1.png';
import attackIcon from '../../../assets/item/artefact/techniques/icon8.png';

import icon from '../../../assets/item/artefact/shroudedForestWand.png';
import { Buff } from '../../../types/buff';
import { getToxicity } from '../../../util/getToxicity';

const forestAura: Buff = {
  name: 'Aura of the Forest',
  icon: buffIcon,
  canStack: true,
  stats: {
    maxtoxicity: {
      value: getToxicity('bodyForging', 0.05),
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
};

const attack: ArtefactTechnique = {
  icon: attackIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.35,
        stat: 'artefactpower',
      },
    },
  ],
};

const forestBuff: ArtefactTechnique = {
  icon: buffIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.05,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'buffSelf',
      buff: forestAura,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const forestBuffPlus: ArtefactTechnique = {
  icon: buffIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.1,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'buffSelf',
      buff: forestAura,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

export const shroudedForestWand: ArtefactItem = {
  vfx: [fragrantVfx],
  kind: 'artefact',
  techniques: [forestBuff, attack, attack],
  name: 'Shrouded Forest Wand',
  description: `A wand crafted using Crystallized Qi, a precious resource coveted by the beasts of the spirit well. Acquiring the materials for this artefact proves quite difficult but unlike most artefacts, the energies of this creation focus on the wielder. It fortifies their blood to allow them to greater withstand pill toxins.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'bodyForging',
};

export const shroudedForestWandPlus: ArtefactItem = {
  vfx: [fragrantVfx],
  kind: 'artefact',
  techniques: [forestBuffPlus, attack, attack],
  name: 'Shrouded Forest Wand+',
  description: `A wand crafted using Crystallized Qi, a precious resource coveted by the beasts of the spirit well. Acquiring the materials for this artefact proves quite difficult but unlike most artefacts, the energies of this creation focus on the wielder. It fortifies their blood to allow them to greater withstand pill toxins.`,
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'bodyForging',
};

export const shroudedForestWands = [shroudedForestWand, shroudedForestWandPlus];
