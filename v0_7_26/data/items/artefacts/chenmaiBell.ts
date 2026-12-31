import { sonicVfx } from '../../vfx/signatures/gapProfiles';
import { ArtefactItem, ArtefactTechnique } from '../../../types/item';

import shieldIcon from '../../../assets/item/artefact/techniques/icon11.png';
import attackIcon from '../../../assets/item/artefact/techniques/icon4.png';

import icon from '../../../assets/item/artefact/chenmaiBell.png';

const shield: ArtefactTechnique = {
  icon: shieldIcon,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.4,
        stat: 'artefactpower',
      },
    },
  ],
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

export const chenmaiBell: ArtefactItem = {
  vfx: [sonicVfx],
  kind: 'artefact',
  techniques: [shield, attack, shield, attack, attack],
  name: 'Chenmai Bell',
  description:
    'This bell was forged by the artisans working for the Chenmai Auction directly, and is often wielded by its attendants and enforcers. The ringing of the bell envelops the bearer in a protective sound, a shield that also causes severe pain to its opponents.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const chenmaiBellPlus: ArtefactItem = {
  vfx: [sonicVfx],
  kind: 'artefact',
  techniques: [shield, attack, shield, attack, shield, attack],
  name: 'Chenmai Bell+',
  description:
    'This bell was forged by the artisans working for the Chenmai Auction directly, and is often wielded by its attendants and enforcers. The ringing of the bell envelops the bearer in a protective sound, a shield that also causes severe pain to its opponents.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};
