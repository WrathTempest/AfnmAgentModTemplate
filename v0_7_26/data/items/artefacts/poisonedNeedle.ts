
import { toxicVfx } from '../../vfx/techniques/toxic';
import { ArtefactItem, Buff, Technique } from '../../../types';
import icon from '../../../assets/item/artefact/poisonedNeedle.png';
import needlePoisonIcon from '../../../assets/item/artefact/techniques/icon1.png';
import needlePierceIcon from '../../../assets/item/artefact/techniques/icon5.png';

const needlePoison: Buff = {
  name: 'Needle Poison',
  icon: needlePoisonIcon,
  canStack: true,
  stats: undefined,
  tooltip: `Before each technique lose {damageSelf.amount} per stack.<br>This amount cannot exceed <num>0.5%</num> of <name>Max HP</name>.`,
  beforeTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.6,
        stat: 'artefactpower',
        scaling: 'stacks',
        max: {
          value: 1,
          stat: undefined,
          eqn: `(target.maxhp * 0.005)`,
        },
      },
    },
  ],
  stacks: 1,
};

const needlePoisonPlus: Buff = {
  name: 'Needle Poison',
  icon: needlePoisonIcon,
  canStack: true,
  stats: undefined,
  tooltip: `Before each technique lose {damageSelf.amount} per stack.<br>This amount cannot exceed <num>1%</num> of <name>Max HP</name>.`,
  beforeTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.8,
        stat: 'artefactpower',
        scaling: 'stacks',
        max: {
          value: 1,
          stat: undefined,
          eqn: `(target.maxhp * 0.01)`,
        },
      },
    },
  ],
  stacks: 1,
};

const needleAttack: Technique = {

  name: 'Piercing Needle',
  icon: needlePierceIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: needlePoison,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.315,
        stat: 'artefactpower',
      },
    },
  ],
};

const needleAttackPlus: Technique = {

  name: 'Piercing Needle',
  icon: needlePierceIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: needlePoisonPlus,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.375,
        stat: 'artefactpower',
      },
    },
  ],
};

export const poisonedNeedle: ArtefactItem = {
  vfx: [toxicVfx],
  kind: 'artefact',
  techniques: [needleAttack, needleAttack, needleAttack, needleAttack],
  name: 'Poisoned Needle',
  description:
    'A needle forged with ultra light and dense materials and coated in the venom of a fierce spirit beast. This needle flies quick and undetected, allowing the administration of poisons with little to no risk. With deft control, and the right alchemist, this needle is a truly terrifying weapon.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'meridianOpening',
};

export const poisonedNeedlePlus: ArtefactItem = {
  vfx: [toxicVfx],
  kind: 'artefact',
  techniques: [needleAttackPlus, needleAttackPlus, needleAttackPlus, needleAttackPlus],
  name: 'Poisoned Needle+',
  description:
    'A needle forged with ultra light and dense materials and coated in the venom of a fierce spirit beast. This needle flies quick and undetected, allowing the administration of poisons with little to no risk. With deft control, and the right alchemist, this needle is a truly terrifying weapon.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'meridianOpening',
};

export const poisonedNeedles = [poisonedNeedle, poisonedNeedlePlus];
