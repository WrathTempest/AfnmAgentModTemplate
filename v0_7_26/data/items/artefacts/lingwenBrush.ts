import { enlightenmentVfx } from '../../vfx/techniques/enlightenment';
import { ArtefactItem, ArtefactTechnique, Buff } from '../../../types';
import {
  harmonyStacksStep,
  harmonyStatStep,
  harmonyStatUpgrade,
} from '../../../util/harmonyUpgradeHelpers';
import {
  formationCoreFlag,
  formationPartFlag,
} from '../combatConsumables/formationParts/formationFlag';
import { formationTooltip } from '../combatConsumables/formationParts/formationTooltip';
import icon from '../../../assets/item/artefact/lingwenBrush.png';
import atkIcon from '../../../assets/item/artefact/techniques/icon12.png';
import debuffIcon from '../../../assets/item/artefact/techniques/beserkSuffering.png';
import buffIcon from '../../../assets/item/artefact/techniques/brushStroke2.png';
import triggerIcon from '../../../assets/item/artefact/techniques/icon13.png';

const brushBuff: Buff = {
  name: 'Foretold Victory',
  icon: buffIcon,
  canStack: true,
  tooltip: `Each activation of your <name>Formation</name> adds {triggered.add.amount} stack.<br>Before each technique, if you have more than <num>4</num> stacks, activates your <name>Formation</name> {trigger.amount} time.<br>Removed after activation.`,
  stats: {
    itemEffectiveness: {
      value: 3,
      stat: undefined,
    },
  },
  beforeTechniqueEffects: [
    {
      kind: 'trigger',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'more',
        count: 4,
      },
      triggerKey: formationCoreFlag,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'negate',
      condition: {
        kind: 'buff',
        buff: 'self',
        mode: 'more',
        count: 4,
      },
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'add',
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

const brushDeBuff: Buff = {
  name: 'Fabled Routing',
  icon: debuffIcon,
  canStack: true,
  maxStacks: 10,
  stats: {
    barrierMitigation: {
      value: -1,
      stat: undefined,
      scaling: `stacks`,
    },
  },
  stacks: 1,
};

const brushDeBuffPlus: Buff = {
  name: 'Fabled Routing+',
  icon: debuffIcon,
  canStack: true,
  maxStacks: 12,
  stats: {
    barrierMitigation: {
      value: -1,
      stat: undefined,
      scaling: `stacks`,
    },
  },
  stacks: 1,
};

const brushDeBuffS: Buff = {
  name: 'Fabled Routing S',
  icon: debuffIcon,
  canStack: true,
  maxStacks: 8,
  stats: {
    barrierMitigation: {
      value: -2,
      stat: undefined,
      scaling: `stacks`,
      upgradeKey: 'barrierMit',
    },
  },
  stacks: 1,
};

export const brushDamageTechnique: ArtefactTechnique = {
  icon: atkIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.175,
        stat: 'artefactpower',
        customScaling: {
          multiplier: 0.1,
          scaling: formationPartFlag,
        },
      },
    },
  ],
};

export const brushDamageTechniquePlus: ArtefactTechnique = {
  icon: atkIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.2,
        stat: 'artefactpower',
        customScaling: {
          multiplier: 0.1,
          scaling: formationPartFlag,
        },
      },
    },
  ],
};

export const brushDamageTechniqueS: ArtefactTechnique = {
  icon: atkIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.225,
        stat: 'artefactpower',
        upgradeKey: 'techDamage',
        customScaling: {
          multiplier: 0.1,
          scaling: formationPartFlag,
        },
      },
    },
  ],
};

export const brushTriggerTechnique: ArtefactTechnique = {
  icon: triggerIcon,
  tooltip: `Activates your <name>Formation</name> {trigger.amount} time.`,
  effects: [
    {
      kind: 'trigger',
      triggerKey: formationCoreFlag,
      triggerTooltip: formationTooltip,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const brushTriggerTechniqueS: ArtefactTechnique = {
  icon: triggerIcon,
  tooltip: `Activates your <name>Formation</name> {trigger.amount} times.`,
  effects: [
    {
      kind: 'trigger',
      triggerKey: formationCoreFlag,
      triggerTooltip: formationTooltip,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'procs',
      },
    },
  ],
};

const brushBuffTechnique: ArtefactTechnique = {
  icon: buffIcon,
  tooltip: `Gain {buffSelf.amount} {buffSelf.buff}.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: brushBuff,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
};

export const brushDebuffTechnique: ArtefactTechnique = {
  icon: debuffIcon,
  effects: [
    {
      kind: 'buffTarget',
      buff: brushDeBuff,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

export const brushDebuffTechniquePlus: ArtefactTechnique = {
  icon: debuffIcon,
  effects: [
    {
      kind: 'buffTarget',
      buff: brushDeBuffPlus,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

export const brushDebuffTechniqueS: ArtefactTechnique = {
  icon: debuffIcon,
  effects: [
    {
      kind: 'buffTarget',
      buff: brushDeBuffS,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'debuffStacks',
      },
    },
  ],
};

export const lingwenBrush: ArtefactItem = {
  vfx: [enlightenmentVfx],
  kind: 'artefact',
  techniques: [
    brushDebuffTechnique,
    brushTriggerTechnique,
    brushBuffTechnique,
    brushDamageTechnique,
    brushDamageTechnique,
    brushBuffTechnique,
  ],
  name: 'Lingwen Brush',
  description: `Sometimes mistaken for a simple calligraphy brush, this tool controls a fraction of the powers of fate. By writing the woes and victories of the user's surroundings, they are capable of unleashing disaster or blessings at whim. Paired with a formation this brush can edit the course of battle, allowing the user to manipulate the outcome of the battle as they desire.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const lingwenBrushPlus: ArtefactItem = {
  vfx: [enlightenmentVfx],
  kind: 'artefact',
  techniques: [
    brushDebuffTechniquePlus,
    brushTriggerTechnique,
    brushBuffTechnique,
    brushDamageTechniquePlus,
    brushBuffTechnique,
    brushTriggerTechnique,
  ],
  name: 'Lingwen Brush+',
  description: `Sometimes mistaken for a simple calligraphy brush, this tool controls a fraction of the powers of fate. By writing the woes and victories of the user's surroundings, they are capable of unleashing disaster or blessings at whim. Paired with a formation this brush can edit the course of battle, allowing the user to manipulate the outcome of the battle as they desire.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const lingwenBrushS: ArtefactItem = {
  vfx: [enlightenmentVfx],
  kind: 'artefact',
  techniques: [
    brushDebuffTechniqueS,
    brushTriggerTechniqueS,
    brushBuffTechnique,
    brushDamageTechniqueS,
    brushDamageTechniqueS,
    brushBuffTechnique,
  ],
  name: 'Lingwen Brush S',
  description: `Sometimes mistaken for a simple calligraphy brush, this tool controls a fraction of the powers of fate. By writing the woes and victories of the user's surroundings, they are capable of unleashing disaster or blessings at whim. Paired with a formation this brush can edit the course of battle, allowing the user to manipulate the outcome of the battle as they desire.`,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    alchemical: harmonyStacksStep('debuffStacks', brushDeBuffS.name, 8),
    forge: harmonyStacksStep('stacks', brushBuff.name, 13),
    resonance: harmonyStatUpgrade('techDamage', 'Artefact Technique Damage'),
    inscription: harmonyStatStep('procs', 'Activations', 8),
    enhancingEcho: harmonyStatUpgrade('barrierMit', 'Barrier Effectiveness', {
        percent: 20,
        tooltip: 'Increase <name>Barrier Effectiveness</name> reduction by <num>{change}%</num>',
      }),
  },
};

export const lingwenBrushUV: ArtefactItem = {
  vfx: [enlightenmentVfx],
  kind: 'artefact',
  techniques: [
    brushDebuffTechniqueS,
    brushTriggerTechniqueS,
    brushBuffTechnique,
    brushDamageTechniqueS,
    brushDamageTechniqueS,
    brushTriggerTechniqueS,
    brushBuffTechnique,
  ],
  name: 'Lingwen Brush U (V)',
  description: `Sometimes mistaken for a simple calligraphy brush, this tool controls a fraction of the powers of fate. By writing the woes and victories of the user's surroundings, they are capable of unleashing disaster or blessings at whim. Paired with a formation this brush can edit the course of battle, allowing the user to manipulate the outcome of the battle as they desire.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: lingwenBrushS,
  upgradeHarmonies: lingwenBrushS.upgradeHarmonies,
};

export const lingwenBrushes = [lingwenBrush, lingwenBrushPlus, lingwenBrushS, lingwenBrushUV];
