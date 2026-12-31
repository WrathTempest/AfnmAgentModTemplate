import icon from '../../../assets/item/artefact/celestialTalon.png';
import { ArtefactItem, ArtefactTechnique } from '../../../types/item';

import cutIcon from '../../../assets/item/artefact/techniques/icon5.png';
import sickenIcon from '../../../assets/item/artefact/techniques/icon14.png';

import { Buff } from '../../../types/buff';

const starsickness: Buff = {
  name: 'Starsickness',
  icon: sickenIcon,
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
};

const sicken: ArtefactTechnique = {
  icon: sickenIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.2,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'buffTarget',
      buff: starsickness,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const sickenPlus: ArtefactTechnique = {
  icon: sickenIcon,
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
      buff: starsickness,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const cut: ArtefactTechnique = {
  icon: cutIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'artefactpower',
      },
    },
  ],
};

export const celestialTalon: ArtefactItem = {
  kind: 'artefact',
  techniques: [sicken, cut, sicken, cut],
  name: 'Celestial Talon',
  description:
    'An animated blade made from heavenly rocks. Its esoteric materials gives it a sapping effect that weakens those it hits.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};

export const celestialTalonPlus: ArtefactItem = {
  kind: 'artefact',
  techniques: [sickenPlus, cut, sickenPlus, cut],
  name: 'Celestial Talon+',
  description:
    'An animated blade made from heavenly rocks. Its esoteric materials gives it a sapping effect that weakens those it hits.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
};

export const celestialTalons = [celestialTalon, celestialTalonPlus];
