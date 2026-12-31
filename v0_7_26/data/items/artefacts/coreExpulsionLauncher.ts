import { coreLauncherVfx } from '../../vfx/signatures/gapProfiles';
import { ArtefactItem, ArtefactTechnique } from '../../../types';
import {
  harmonyStacksStep,
  harmonyStatStep,
  harmonyStatUpgrade,
} from '../../../util/harmonyUpgradeHelpers';

import cutIcon from '../../../assets/item/artefact/techniques/icon5.png';
import buildFlowIcon from '../../../assets/item/artefact/techniques/icon14.png';
import cleanseIcon from '../../../assets/item/artefact/techniques/icon15.png';

import { flow } from '../../techniques/fist/flow';
import { bloodCorruption } from '../../techniques/blood/blood';

import icon from '../../../assets/item/artefact/coreExpulsionLauncher.png';

const strike: ArtefactTechnique = {
  icon: cutIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.6,
        stat: 'artefactpower',
      },
    },
  ],
};

const strikePlus: ArtefactTechnique = {
  icon: cutIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.65,
        stat: 'artefactpower',
      },
    },
  ],
};

const strikeS: ArtefactTechnique = {
  icon: cutIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.7,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
  ],
};

const buildFlow: ArtefactTechnique = {
  icon: buildFlowIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: flow,
      condition: {
        kind: 'buff',
        buff: bloodCorruption,
        mode: 'more',
        count: 3,
      },
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const buildFlowPlus: ArtefactTechnique = {
  icon: buildFlowIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: flow,
      condition: {
        kind: 'buff',
        buff: bloodCorruption,
        mode: 'more',
        count: 3,
      },
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

const buildFlowS: ArtefactTechnique = {
  icon: buildFlowIcon,
  effects: [
    {
      kind: 'buffSelf',
      buff: flow,
      condition: {
        kind: 'buff',
        buff: bloodCorruption,
        mode: 'more',
        count: 3,
      },
      amount: {
        value: 4,
        stat: undefined,
        upgradeKey: 'flowStacks',
      },
    },
  ],
};

const cleanse: ArtefactTechnique = {
  icon: cleanseIcon,
  effects: [
    {
      kind: 'consumeSelf',
      buff: bloodCorruption,
      amount: {
        value: 5,
        stat: undefined,
      },
    },
  ],
};

const cleansePlus: ArtefactTechnique = {
  icon: cleanseIcon,
  effects: [
    {
      kind: 'consumeSelf',
      buff: bloodCorruption,
      amount: {
        value: 8,
        stat: undefined,
      },
    },
  ],
};

const cleanseS: ArtefactTechnique = {
  icon: cleanseIcon,
  effects: [
    {
      kind: 'consumeSelf',
      buff: bloodCorruption,
      amount: {
        value: 11,
        stat: undefined,
        upgradeKey: 'cleanse',
      },
    },
  ],
};

export const coreExpulsionLauncher: ArtefactItem = {
  vfx: [coreLauncherVfx],
  kind: 'artefact',
  techniques: [buildFlow, strike, buildFlow, strike, buildFlow, strike, cleanse],
  name: 'Core Expulsion Launcher',
  description:
    'Tapping into its wielders flesh, this artefact filters and expels the impurities of the body, allowing its bearer to move with blinding speed. The energy extracted from such a process are then turned into a powerful projectile that can stop even the most powerful of foes in their tracks.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const coreExpulsionLauncherPlus: ArtefactItem = {
  vfx: [coreLauncherVfx],
  kind: 'artefact',
  techniques: [
    buildFlowPlus,
    strikePlus,
    buildFlowPlus,
    strikePlus,
    buildFlowPlus,
    strikePlus,
    cleansePlus,
  ],
  name: 'Core Expulsion Launcher+',
  description:
    'Tapping into its wielders flesh, this artefact filters and expels the impurities of the body, allowing its bearer to move with blinding speed. The energy extracted from such a process are then turned into a powerful projectile that can stop even the most powerful of foes in their tracks.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const coreExpulsionLauncherS: ArtefactItem = {
  vfx: [coreLauncherVfx],
  kind: 'artefact',
  techniques: [buildFlowS, strikeS, buildFlowS, strikeS, buildFlowS, strikeS, cleanseS],
  name: 'Core Expulsion Launcher S',
  description:
    'Tapping into its wielders flesh, this artefact filters and expels the impurities of the body, allowing its bearer to move with blinding speed. The energy extracted from such a process are then turned into a powerful projectile that can stop even the most powerful of foes in their tracks.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    resonance: harmonyStacksStep('flowStacks', flow.name, 6),
    enhancingEcho: harmonyStatStep('cleanse', 'Blood Corruption Consumed', 4, {
      step: 1,
    }),
  },
};

export const coreExpulsionLauncherUVI: ArtefactItem = {
  vfx: [coreLauncherVfx],
  kind: 'artefact',
  techniques: [buildFlowS, strikeS, buildFlowS, strikeS, buildFlowS, strikeS, buildFlowS, cleanseS],
  name: 'Core Expulsion Launcher U (VI)',
  description:
    'Tapping into its wielders flesh, this artefact filters and expels the impurities of the body, allowing its bearer to move with blinding speed. The energy extracted from such a process are then turned into a powerful projectile that can stop even the most powerful of foes in their tracks.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: coreExpulsionLauncherS,
  upgradeHarmonies: coreExpulsionLauncherS.upgradeHarmonies,
};

export const coreExpulsionLaunchers = [
  coreExpulsionLauncher,
  coreExpulsionLauncherPlus,
  coreExpulsionLauncherS,
  coreExpulsionLauncherUVI,
];
