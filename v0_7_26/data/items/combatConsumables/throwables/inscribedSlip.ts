import { enlightenmentVfx } from '../../../vfx/techniques/enlightenment';
import { Buff, CombatItem } from '../../../../types';
import { formationCoreFlag } from '../formationParts/formationFlag';
import { formationTooltip } from '../formationParts/formationTooltip';
import icon from '../../../../assets/item/combatConsumable/inscribedSlip.png';

const inscriptionBuffII: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Inscribed Accumulation',
  icon,
  canStack: true,
  stats: {
    artefactpower: {
      value: 0.1,
      stat: 'artefactpower',
      isItem: true,
    },
  },
  tooltip: `After <num>4</num> techniques, activate your <name>Formation</name> {trigger.amount} time.<br>Removed after activation.<br>Each additional slip adds a stack, shortening the wait by one technique.`,
  combatImage: {
    image: icon,
    position: 'ground',
  },
  beforeTechniqueEffects: [
    {
      kind: 'add',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'trigger',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 4,
        mode: 'more',
      },
      triggerKey: formationCoreFlag,
      triggerTooltip: formationTooltip,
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
        count: 4,
        mode: 'more',
      },
    },
  ],
  stacks: 1,
};

const inscriptionBuffIII: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Inscribed Accumulation (III)',
  icon,
  canStack: true,
  stats: {
    artefactpower: {
      value: 0.1,
      stat: 'artefactpower',
      isItem: true,
    },
  },
  tooltip: `After <num>5</num> techniques, activate your <name>Formation</name> {trigger.amount} time.<br>Removed after activation.<br>Each additional slip adds a stack, shortening the wait by one technique.`,
  combatImage: {
    image: icon,
    position: 'ground',
  },
  beforeTechniqueEffects: [
    {
      kind: 'add',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'trigger',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 5,
        mode: 'more',
      },
      triggerKey: formationCoreFlag,
      triggerTooltip: formationTooltip,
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
        count: 5,
        mode: 'more',
      },
    },
  ],
  stacks: 1,
};

const inscriptionBuffIV: Buff = {
  vfx: [enlightenmentVfx],
  name: 'Inscribed Accumulation (IV)',
  icon,
  canStack: true,
  stats: {
    artefactpower: {
      value: 0.1,
      stat: 'artefactpower',
      isItem: true,
    },
  },
  tooltip: `After <num>6</num> techniques, activate your <name>Formation</name> {trigger.amount} times.<br>Removed after activation.<br>Each additional slip adds a stack, shortening the wait by one technique.`,
  combatImage: {
    image: icon,
    position: 'ground',
  },
  beforeTechniqueEffects: [
    {
      kind: 'add',
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'trigger',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 6,
        mode: 'more',
      },
      triggerKey: formationCoreFlag,
      triggerTooltip: formationTooltip,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
    {
      kind: 'negate',
      condition: {
        kind: 'buff',
        buff: 'self',
        count: 6,
        mode: 'more',
      },
    },
  ],
  stacks: 1,
};

export const inscribedSlipII: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: inscriptionBuffII,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Inscribed Slip',
  description:
    "A jade slip pre-inscribed with glyphs. Utilizing the jade slip has it begin absorbing qi from the surroundings and ultimately activating the user's formation when it fully powers up.",
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'meridianOpening',
};

export const inscribedSlipIII: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: inscriptionBuffIII,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Inscribed Slip (III)',
  description:
    "A jade slip pre-inscribed with glyphs. Utilizing the jade slip has it begin absorbing qi from the surroundings and ultimately activating the user's formation when it fully powers up.",
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'qiCondensation',
};

export const inscribedSlipIV: CombatItem = {
  kind: 'consumable',
  effects: [
    {
      kind: 'buffSelf',
      buff: inscriptionBuffIV,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Inscribed Slip (IV)',
  description:
    "A jade slip pre-inscribed with glyphs. Utilizing the jade slip has it begin absorbing qi from the surroundings and ultimately activating the user's formation when it fully powers up.",
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'coreFormation',
};

export const inscribedSlips = [inscribedSlipII, inscribedSlipIII, inscribedSlipIV];
