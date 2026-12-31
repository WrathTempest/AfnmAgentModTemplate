import { monsoonVfx } from '../../vfx/techniques/monsoon';
import { ArtefactItem, ArtefactTechnique } from '../../../types/item';

import tide1Icon from '../../../assets/item/artefact/techniques/icon11.png';
import tide2Icon from '../../../assets/item/artefact/techniques/icon12.png';
import attackIcon from '../../../assets/item/artefact/techniques/icon4.png';

import icon from '../../../assets/item/artefact/changingTides.png';
import { Buff } from '../../../types/buff';

const highTide: Buff = {
  name: 'High Tide',
  icon: tide1Icon,
  canStack: true,
  stats: {
    critchance: {
      value: 10,
      stat: undefined,
    },
  },
  afterTechniqueEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const lowTide: Buff = {
  name: 'Low Tide',
  icon: tide2Icon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 30,
      stat: undefined,
    },
  },
  afterTechniqueEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const attack: ArtefactTechnique = {
  icon: attackIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'artefactpower',
      },
    },
  ],
};

const tideBuff: ArtefactTechnique = {
  icon: tide1Icon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.2,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'buffSelf',
      buff: highTide,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const tideDebuff: ArtefactTechnique = {
  icon: tide2Icon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.25,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'buffTarget',
      buff: lowTide,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const tideBuffPlus: ArtefactTechnique = {
  icon: tide1Icon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.25,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'buffSelf',
      buff: highTide,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

const tideDebuffPlus: ArtefactTechnique = {
  icon: tide2Icon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'buffTarget',
      buff: lowTide,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

export const changingTides: ArtefactItem = {
  vfx: [monsoonVfx],
  kind: 'artefact',
  techniques: [tideBuff, attack, attack, tideDebuff],
  name: 'Changing Tides',
  description: `Flying circular blades with materials that imbue the presence of the lake on itself and its wielder. Its spirit core pulls from the burning blood, tempered by its proximity to the Bifang Crane corpse. The discs have adopted an aggressive assault style as a result.`,
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};

export const changingTidesPlus: ArtefactItem = {
  vfx: [monsoonVfx],
  kind: 'artefact',
  techniques: [tideBuffPlus, attack, attack, tideDebuffPlus],
  name: 'Changing Tides+',
  description: `Flying circular blades with materials that imbue the presence of the lake on itself and its wielder. Its spirit core pulls from the burning blood, tempered by its proximity to the Bifang Crane corpse. The discs have adopted an aggressive assault style as a result.`,
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
};

export const bothChangingTides = [changingTides, changingTidesPlus];
