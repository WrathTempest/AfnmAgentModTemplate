import { ArtefactItem, ArtefactTechnique } from '../../../types';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { deadlyFocus } from '../../techniques/fist/deadlyFocus';
import { flow } from '../../techniques/fist/flow';
import { rippleForce } from '../../techniques/fist/rippleForce';

import icon from '../../../assets/item/artefact/mountainStanceCore.png';

const focus: ArtefactTechnique = {
  icon: deadlyFocus.icon,
  effects: [
    {
      kind: 'buffSelf',
      buff: deadlyFocus,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'focusStacks',
      },
    },
  ],
};

const ripple: ArtefactTechnique = {
  icon: rippleForce.icon,
  effects: [
    {
      kind: 'buffSelf',
      buff: rippleForce,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const rippleS: ArtefactTechnique = {
  icon: rippleForce.icon,
  effects: [
    {
      kind: 'buffSelf',
      buff: rippleForce,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'rippleStacks',
      },
    },
  ],
};

const strike: ArtefactTechnique = {
  icon: flow.icon,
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
      buff: flow,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const strikePlus: ArtefactTechnique = {
  icon: flow.icon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'buffSelf',
      buff: flow,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'flowStacks',
      },
    },
  ],
};

export const mountainStanceCore: ArtefactItem = {
  kind: 'artefact',
  techniques: [strike, strike, strike, strike, strike, ripple, focus],
  name: 'Mountain Stance Core',
  description:
    'It was the beasts that first exhibited signs of use of the golden power of the fist arts. That is what legend says Ying Meihua studied to bring it into her control. In the long eons since that day however the beasts seem to have lost such an ability, regressing to base qi manipulation in their eternal strive to kill all.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const mountainStanceCorePlus: ArtefactItem = {
  kind: 'artefact',
  techniques: [strikePlus, strikePlus, strikePlus, strikePlus, strikePlus, ripple, focus],
  name: 'Mountain Stance Core+',
  description:
    'It was the beasts that first exhibited signs of use of the golden power of the fist arts. That is what legend says Ying Meihua studied to bring it into her control. In the long eons since that day however the beasts seem to have lost such an ability, regressing to base qi manipulation in their eternal strive to kill all.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const mountainStanceCoreS: ArtefactItem = {
  kind: 'artefact',
  techniques: [strikePlus, strikePlus, strikePlus, strikePlus, strikePlus, rippleS, focus],
  name: 'Mountain Stance Core S',
  description:
    'It was the beasts that first exhibited signs of use of the golden power of the fist arts. That is what legend says Ying Meihua studied to bring it into her control. In the long eons since that day however the beasts seem to have lost such an ability, regressing to base qi manipulation in their eternal strive to kill all.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    resonance: harmonyStacksStep('flowStacks', flow.name, 13),
    inscription: harmonyStacksStep('rippleStacks', rippleForce.name, 8),
    // One Deadly Focus per use, so a second one doubles it.
    forge: harmonyStacksStep('focusStacks', deadlyFocus.name, 13),
  },
};

export const mountainStanceCoreUVI: ArtefactItem = {
  kind: 'artefact',
  techniques: [
    strikePlus,
    strikePlus,
    strikePlus,
    strikePlus,
    strikePlus,
    strikePlus,
    rippleS,
    focus,
  ],
  name: 'Mountain Stance Core U (VI)',
  description:
    'It was the beasts that first exhibited signs of use of the golden power of the fist arts. That is what legend says Ying Meihua studied to bring it into her control. In the long eons since that day however the beasts seem to have lost such an ability, regressing to base qi manipulation in their eternal strive to kill all.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: mountainStanceCoreS,
  upgradeHarmonies: mountainStanceCoreS.upgradeHarmonies,
};

export const mountainStanceCores = [
  mountainStanceCore,
  mountainStanceCorePlus,
  mountainStanceCoreS,
  mountainStanceCoreUVI,
];
