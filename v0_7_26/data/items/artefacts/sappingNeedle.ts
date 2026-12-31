import { bloodVfx } from '../../vfx/techniques/blood';
import icon from '../../../assets/item/artefact/sappingNeedle.png';
import attackIcon from '../../../assets/item/artefact/techniques/icon9.png';
import cleanseIcon from '../../../assets/item/artefact/techniques/icon5.png';

import { ArtefactItem, ArtefactTechnique } from '../../../types';
import { shadowSickness } from '../../mine/shadowSickness';

const shadowSurgeR3: ArtefactTechnique = {
  icon: attackIcon,
  tooltip:
    'If you have at least <num>1</num> stack of <name>Shadow Sickness</name>, then deal {damage.amount} damage.',
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: shadowSickness,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 0.7,
        stat: 'artefactpower',
      },
    },
  ],
};

const shadowSurgeR4: ArtefactTechnique = {
  icon: attackIcon,
  tooltip:
    'If you have at least <num>1</num> stack of <name>Shadow Sickness</name>, then deal {damage.amount} damage.',
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: shadowSickness,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 0.85,
        stat: 'artefactpower',
      },
    },
  ],
};

const shadowSurgeR5: ArtefactTechnique = {
  icon: attackIcon,
  tooltip:
    'If you have at least <num>1</num> stack of <name>Shadow Sickness</name>, then deal {damage.amount} damage.',
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: shadowSickness,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 1,
        stat: 'artefactpower',
      },
    },
  ],
};

const shadowCleanse: ArtefactTechnique = {
  icon: cleanseIcon,
  effects: [
    {
      kind: 'consumeSelf',
      buff: shadowSickness,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const sappingNeedleR3: ArtefactItem = {
  vfx: [bloodVfx],
  kind: 'artefact',
  techniques: [
    shadowSurgeR3,
    shadowSurgeR3,
    shadowSurgeR3,
    shadowSurgeR3,
    shadowSurgeR3,
    shadowSurgeR3,
    shadowCleanse,
  ],
  name: 'Sapping Needle (Tainted)',
  description:
    'A needle, crafted in a time long ago. When fed the corroding shadows of the Yinying mine it springs into life, tearing through its wielders opponents with brutal ease.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const sappingNeedleR4: ArtefactItem = {
  vfx: [bloodVfx],
  kind: 'artefact',
  techniques: [
    shadowSurgeR4,
    shadowSurgeR4,
    shadowSurgeR4,
    shadowSurgeR4,
    shadowSurgeR4,
    shadowSurgeR4,
    shadowCleanse,
  ],
  name: 'Sapping Needle (Ominous)',
  description:
    'A needle, crafted in a time long ago. When fed the corroding shadows of the Yinying mine it springs into life, tearing through its wielders opponents with brutal ease.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const sappingNeedleR5: ArtefactItem = {
  vfx: [bloodVfx],
  kind: 'artefact',
  techniques: [
    shadowSurgeR5,
    shadowSurgeR5,
    shadowSurgeR5,
    shadowSurgeR5,
    shadowSurgeR5,
    shadowSurgeR5,
    shadowCleanse,
  ],
  name: 'Sapping Needle (Seething)',
  description:
    'A needle, crafted in a time long ago. When fed the corroding shadows of the Yinying mine it springs into life, tearing through its wielders opponents with brutal ease.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
};

export const sappingNeedles = [sappingNeedleR3, sappingNeedleR4, sappingNeedleR5];
