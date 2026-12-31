import { fateVfx } from '../../vfx/techniques/fate';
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
import icon from '../../../assets/item/artefact/FatescribeBrush.png';
import buffIcon from '../../../assets/item/artefact/techniques/brushStroke2.png';
import {
  brushDebuffTechnique,
  brushTriggerTechnique,
  brushDamageTechnique,
  brushDebuffTechniquePlus,
  brushDamageTechniquePlus,
  brushDebuffTechniqueS,
  brushTriggerTechniqueS,
  brushDamageTechniqueS,
} from './lingwenBrush';

const decreeBuff: Buff = {
  name: 'Foretold Victory',
  icon: buffIcon,
  canStack: true,
  tooltip: `Each activation of your <name>Formation</name> adds {triggered.add.amount} stack.<br>Before each technique, if you have more than <num>4</num> stacks, activates your <name>Formation</name> {trigger.amount} time.<br>Removed after activation.`,
  stats: {
    itemEffectiveness: {
      value: 3,
      stat: undefined,
      scaling: formationPartFlag,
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

const decreeBuffTechnique: ArtefactTechnique = {
  icon: buffIcon,
  tooltip: `Gain {buffSelf.amount} {buffSelf.buff}.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: decreeBuff,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'decreeStacks',
      },
    },
  ],
};

const decreeDescription = `Sometimes mistaken for a simple calligraphy brush, this tool controls a fraction of the powers of fate. By writing the woes and victories of the user's surroundings, they are capable of unleashing disaster or blessings at whim. Paired with a formation this brush can edit the course of battle, allowing the user to manipulate the outcome of the battle as they desire.`;

export const fatescribeBrush: ArtefactItem = {
  vfx: [fateVfx],
  kind: 'artefact',
  techniques: [
    brushDebuffTechnique,
    brushTriggerTechnique,
    decreeBuffTechnique,
    brushDamageTechnique,
    brushDamageTechnique,
    decreeBuffTechnique,
    brushTriggerTechnique,
    brushDamageTechnique,
  ],
  name: 'Fatescribe Brush',
  description: decreeDescription,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const fatescribeBrushPlus: ArtefactItem = {
  vfx: [fateVfx],
  kind: 'artefact',
  techniques: [
    brushDebuffTechniquePlus,
    brushTriggerTechnique,
    decreeBuffTechnique,
    brushDamageTechniquePlus,
    brushDamageTechniquePlus,
    decreeBuffTechnique,
    brushTriggerTechnique,
    brushDamageTechniquePlus,
  ],
  name: 'Fatescribe Brush+',
  description: decreeDescription,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const fatescribeBrushS: ArtefactItem = {
  vfx: [fateVfx],
  kind: 'artefact',
  techniques: [
    brushDebuffTechniqueS,
    brushTriggerTechniqueS,
    decreeBuffTechnique,
    brushDamageTechniqueS,
    brushDamageTechniqueS,
    decreeBuffTechnique,
    brushTriggerTechniqueS,
    brushDamageTechniqueS,
  ],
  name: 'Fatescribe Brush S',
  description: decreeDescription,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    resonance: harmonyStatUpgrade('techDamage', 'Artefact Technique Damage'),
    inscription: harmonyStatStep('procs', 'Formation Activations', 8),
    alchemical: harmonyStacksStep('debuffStacks', 'Fabled Routing', 8),
    forge: harmonyStacksStep('decreeStacks', decreeBuff.name, 13),
    enhancingEcho: harmonyStatUpgrade('barrierMit', 'Barrier Effectiveness', {
        tooltip:
          'Increase the <name>Barrier Effectiveness</name> the debuff strips by <num>{change}%</num>',
      }),
  },
};

export const fatescribeBrushs = [fatescribeBrush, fatescribeBrushPlus, fatescribeBrushS];
