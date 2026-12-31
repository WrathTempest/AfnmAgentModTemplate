import { Buff, ArtefactTechnique, ArtefactItem } from '../../../types';
import { shadowSickness } from '../../mine/shadowSickness';

import icon from '../../../assets/item/artefact/twistedFan.png';
import attackIcon from '../../../assets/item/artefact/techniques/icon15.png';
import burstIcon from '../../../assets/item/artefact/techniques/icon4.png';

const corrosion: Buff = {
  name: 'Shadow Corrosion',
  icon: attackIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 200,
        stat: undefined,
      },
    },
  },
  stacks: 1,
};

const shadowSurgeR3: ArtefactTechnique = {
  icon: attackIcon,
  effects: [
    {
      kind: 'buffTarget',
      buff: corrosion,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.55,
        stat: 'artefactpower',
      },
    },
  ],
};

const shadowSurgeR4: ArtefactTechnique = {
  icon: attackIcon,
  effects: [
    {
      kind: 'buffTarget',
      buff: corrosion,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.65,
        stat: 'artefactpower',
      },
    },
  ],
};

const shadowSurgeR5: ArtefactTechnique = {
  icon: attackIcon,
  effects: [
    {
      kind: 'buffTarget',
      buff: corrosion,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.75,
        stat: 'artefactpower',
      },
    },
  ],
};

const shadowBurst: ArtefactTechnique = {
  icon: burstIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: shadowSickness,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'artefactpower',
      },
    },
  ],
};

export const twistedFanR3: ArtefactItem = {
  kind: 'artefact',
  techniques: [
    shadowSurgeR3,
    shadowSurgeR3,
    shadowSurgeR3,
    shadowSurgeR3,
    shadowSurgeR3,
    shadowSurgeR3,
    shadowBurst,
  ],
  name: 'Twisted Fan (Tainted)',
  description:
    'The surface of this fan seems almost oily, coated with a thick layer of writhing shadows. When it is swung the shadows flare out, corrupting all in their path, even their wielder.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const twistedFanR4: ArtefactItem = {
  kind: 'artefact',
  techniques: [
    shadowSurgeR4,
    shadowSurgeR4,
    shadowSurgeR4,
    shadowSurgeR4,
    shadowSurgeR4,
    shadowSurgeR4,
    shadowBurst,
  ],
  name: 'Twisted Fan (Ominous)',
  description:
    'The surface of this fan seems almost oily, coated with a thick layer of writhing shadows. When it is swung the shadows flare out, corrupting all in their path, even their wielder.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const twistedFanR5: ArtefactItem = {
  kind: 'artefact',
  techniques: [
    shadowSurgeR5,
    shadowSurgeR5,
    shadowSurgeR5,
    shadowSurgeR5,
    shadowSurgeR5,
    shadowSurgeR5,
    shadowBurst,
  ],
  name: 'Twisted Fan (Seething)',
  description:
    'The surface of this fan seems almost oily, coated with a thick layer of writhing shadows. When it is swung the shadows flare out, corrupting all in their path, even their wielder.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};

export const twistedFans = [twistedFanR3, twistedFanR4, twistedFanR5];
