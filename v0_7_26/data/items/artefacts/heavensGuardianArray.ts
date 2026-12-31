import { formationVfx } from '../../vfx/techniques/formation';
import { ArtefactItem, ArtefactTechnique } from '../../../types';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { qiVial } from '../../techniques/none/immortalFang/qiVial';

import barrierIcon from '../../../assets/item/artefact/techniques/icon4.png';
import icon from '../../../assets/item/artefact/heavensGuardianArray.png';

// Guardian's Aegis - celestial protection that strengthens under adversity
const guardianAegis: ArtefactTechnique = {
  icon: barrierIcon,
  tooltip: `Gain {[0].amount} barrier.
  <br/>
  If health is less than <num>75%</num> gain an extra {[1].amount} barrier.
  <br/>
  If health is less than <num>50%</num> gain an extra {[2].amount} barrier and gain {[3].amount} of {[3].buff}.
  `,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.2,
        stat: 'artefactpower',
      },
    },

    {
      kind: 'barrier',
      condition: {
        kind: 'hp',
        percentage: 75,
        mode: 'less',
      },
      amount: {
        value: 0.3,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'barrier',
      condition: {
        kind: 'hp',
        percentage: 50,
        mode: 'less',
      },
      amount: {
        value: 0.4,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'hp',
        percentage: 50,
        mode: 'less',
      },
      buff: qiVial,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const guardianAegisPlus: ArtefactTechnique = {
  icon: barrierIcon,
  tooltip: `Gain {[0].amount} barrier.
  <br/>
  If health is less than <num>75%</num> gain an extra {[1].amount} barrier.
  <br/>
  If health is less than <num>50%</num> gain an extra {[2].amount} barrier and gain {[3].amount} of {[3].buff}.
  `,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.25,
        stat: 'artefactpower',
      },
    },

    {
      kind: 'barrier',
      condition: {
        kind: 'hp',
        percentage: 75,
        mode: 'less',
      },
      amount: {
        value: 0.35,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'barrier',
      condition: {
        kind: 'hp',
        percentage: 50,
        mode: 'less',
      },
      amount: {
        value: 0.45,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'hp',
        percentage: 50,
        mode: 'less',
      },
      buff: qiVial,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const guardianAegisS: ArtefactTechnique = {
  icon: barrierIcon,
  tooltip: `Gain {[0].amount} barrier.
  <br/>
  If health is less than <num>75%</num> gain an extra {[1].amount} barrier.
  <br/>
  If health is less than <num>50%</num> gain an extra {[2].amount} barrier and gain {[3].amount} of {[3].buff}.
  `,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.3,
        stat: 'artefactpower',
        upgradeKey: 'barrier',
      },
    },

    {
      kind: 'barrier',
      condition: {
        kind: 'hp',
        percentage: 75,
        mode: 'less',
      },
      amount: {
        value: 0.4,
        stat: 'artefactpower',
        upgradeKey: 'barrier',
      },
    },
    {
      kind: 'barrier',
      condition: {
        kind: 'hp',
        percentage: 50,
        mode: 'less',
      },
      amount: {
        value: 0.5,
        stat: 'artefactpower',
        upgradeKey: 'barrier',
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'hp',
        percentage: 50,
        mode: 'less',
      },
      buff: qiVial,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'vialStacks',
      },
    },
  ],
};

export const heavensGuardianArray: ArtefactItem = {
  vfx: [formationVfx],
  kind: 'artefact',
  techniques: [
    guardianAegis,
    guardianAegis,
    guardianAegis,
    guardianAegis,
    guardianAegis,
    guardianAegis,
    guardianAegis,
  ],
  name: "Heaven's Guardian Array",
  description:
    "A celestial formation array created by the Immortal Fang society's greatest artificers. This automated defense system channels heavenly qi through seven synchronized guardian spirits, each one strengthening its protection as the wielder faces greater peril. The array grows more resolute as adversity mounts, embodying the principle that true protection emerges from the crucible of hardship.",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const heavensGuardianArrayPlus: ArtefactItem = {
  vfx: [formationVfx],
  kind: 'artefact',
  techniques: [
    guardianAegisPlus,
    guardianAegisPlus,
    guardianAegisPlus,
    guardianAegisPlus,
    guardianAegisPlus,
    guardianAegisPlus,
    guardianAegisPlus,
  ],
  name: "Heaven's Guardian Array+",
  description:
    "A celestial formation array created by the Immortal Fang society's greatest artificers. This automated defense system channels heavenly qi through seven synchronized guardian spirits, each one strengthening its protection as the wielder faces greater peril. The array grows more resolute as adversity mounts, embodying the principle that true protection emerges from the crucible of hardship.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const heavensGuardianArrayS: ArtefactItem = {
  vfx: [formationVfx],
  kind: 'artefact',
  techniques: [
    guardianAegisS,
    guardianAegisS,
    guardianAegisS,
    guardianAegisS,
    guardianAegisS,
    guardianAegisS,
    guardianAegisS,
  ],
  name: "Heaven's Guardian Array S",
  description:
    "A celestial formation array created by the Immortal Fang society's greatest artificers. This automated defense system channels heavenly qi through seven synchronized guardian spirits, each one strengthening its protection as the wielder faces greater peril. The array grows more resolute as adversity mounts, embodying the principle that true protection emerges from the crucible of hardship.",
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    resonance: harmonyStatUpgrade('barrier', 'Artefact Technique Barrier'),
    enhancingEcho: harmonyStacksStep('vialStacks', qiVial.name, 13),
  },
};

export const heavensGuardianArrayUVI: ArtefactItem = {
  vfx: [formationVfx],
  kind: 'artefact',
  techniques: [
    guardianAegisS,
    guardianAegisS,
    guardianAegisS,
    guardianAegisS,
    guardianAegisS,
    guardianAegisS,
    guardianAegisS,
    guardianAegisS,
  ],
  name: "Heaven's Guardian Array U (VI)",
  description:
    "A celestial formation array created by the Immortal Fang society's greatest artificers. This automated defense system channels heavenly qi through seven synchronized guardian spirits, each one strengthening its protection as the wielder faces greater peril. The array grows more resolute as adversity mounts, embodying the principle that true protection emerges from the crucible of hardship.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: heavensGuardianArrayS,
  upgradeHarmonies: heavensGuardianArrayS.upgradeHarmonies,
};

export const heavensGuardianArrays = [
  heavensGuardianArray,
  heavensGuardianArrayPlus,
  heavensGuardianArrayS,
  heavensGuardianArrayUVI,
];
