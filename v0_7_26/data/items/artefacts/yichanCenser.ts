import { ArtefactItem, ArtefactTechnique } from '../../../types/item';

import distractIcon from '../../../assets/item/artefact/techniques/icon15.png';
import confoundIcon from '../../../assets/item/artefact/techniques/icon14.png';
import icon from '../../../assets/item/artefact/yichanCenser.png';

const distract: ArtefactTechnique = {
  icon: distractIcon,
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Distracted',
        icon: distractIcon,
        canStack: true,
        stats: {
          vulnerability: {
            value: 15,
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
      },
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const distractPlus: ArtefactTechnique = {
  icon: distractIcon,
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Distracted+',
        icon: distractIcon,
        canStack: true,
        stats: {
          vulnerability: {
            value: 20,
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
      },
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const confound: ArtefactTechnique = {
  icon: confoundIcon,
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Confounded',
        icon: confoundIcon,
        canStack: true,
        stats: {
          weakness: {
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
      },
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const confoundPlus: ArtefactTechnique = {
  icon: confoundIcon,
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Confounded+',
        icon: confoundIcon,
        canStack: true,
        stats: {
          weakness: {
            value: 20,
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
      },
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

export const yichanCenser: ArtefactItem = {
  kind: 'artefact',
  techniques: [distract, distract, distract, confound, confound],
  name: 'Yichan Censer',
  description:
    "A censer, forged in the likeness of those used in the Yichan Court in the days of the Emperor. The mystic incense it burns within confuddles the mind of the wielder's foes, turning them into nothing more than immobile targets.",
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'qiCondensation',
};

export const yichanCenserPlus: ArtefactItem = {
  kind: 'artefact',
  techniques: [distractPlus, distractPlus, distractPlus, confoundPlus, confoundPlus],
  name: 'Yichan Censer+',
  description:
    "A censer, forged in the likeness of those used in the Yichan Court in the days of the Emperor. The mystic incense it burns within confuddles the mind of the wielder's foes, turning them into nothing more than immobile targets.",
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'qiCondensation',
};

export const yichanCensers = [yichanCenser, yichanCenserPlus];
