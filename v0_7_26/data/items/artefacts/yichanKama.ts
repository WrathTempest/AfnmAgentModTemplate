import { ArtefactItem, ArtefactTechnique, Buff } from '../../../types';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import gashIcon from '../../../assets/item/artefact/techniques/icon5.png';
import barrierIcon from '../../../assets/item/artefact/techniques/icon3.png';
import finisherIcon from '../../../assets/item/artefact/techniques/icon8.png';
import finisherBuffIcon from '../../../assets/item/artefact/techniques/icon7.png';
import finisherDebuffIcon from '../../../assets/item/artefact/techniques/icon10.png';
import icon from '../../../assets/item/artefact/yichanKama.png';

export const gashBuff: Buff = {
  name: 'Gash',
  icon: gashIcon,
  canStack: true,
  stats: undefined,
  tooltip: `Each time you take damage to your health, gain a stack.<br>At the end of the round take {damageSelf.amount} damage per stack and remove all stacks.`,
  onRoundEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.5,
        stat: 'artefactpower',
        scaling: 'stacks',
      },
    },
    {
      kind: 'negate',
    },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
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

const finisherBuff: Buff = {
  name: 'Siphoned Energy',
  icon: finisherBuffIcon,
  canStack: true,
  stats: {
    barrierBoost: {
      value: 10,
      stat: undefined,
    },
    damageBoost: {
      value: 10,
      stat: undefined,
    },
  },
  onRoundEffects: [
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

const finisherDebuff: Buff = {
  name: 'Debilitating Wound',
  icon: finisherDebuffIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 20,
      stat: undefined,
    },
    vulnerability: {
      value: 20,
      stat: undefined,
    },
    barrierBleed: {
      value: 20,
      stat: undefined,
    },
  },
  onRoundEffects: [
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

const gash: ArtefactTechnique = {
  icon: gashIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.6,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'buffTarget',
      buff: gashBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const gashPlus: ArtefactTechnique = {
  icon: gashIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.65,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'buffTarget',
      buff: gashBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const gashS: ArtefactTechnique = {
  icon: gashIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.7,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'buffTarget',
      buff: gashBuff,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'gashStacks',
      },
    },
  ],
};

const barrier: ArtefactTechnique = {
  icon: barrierIcon,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.05,
        stat: 'artefactpower',
      },
    },
  ],
};

const barrierPlus: ArtefactTechnique = {
  icon: barrierIcon,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.07,
        stat: 'artefactpower',
      },
    },
  ],
};

const barrierS: ArtefactTechnique = {
  icon: barrierIcon,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.11,
        stat: 'artefactpower',
        upgradeKey: 'barrier',
      },
    },
  ],
};

const finisher: ArtefactTechnique = {
  icon: finisherIcon,
  tooltip: `Deal {damage.amount}.<br>If <name>${gashBuff.name}</name> stacks are greater than <num>5</num> heal for {heal.amount}.<br>If <name>${gashBuff.name}</name> stacks are greater than <num>10</num> gain {buffSelf.amount} of {buffSelf.buff}.<br>If <name>${gashBuff.name}</name> stacks are greater than <num>20</num> inflict {buffTarget.amount} of {buffTarget.buff}.`,
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'condition',
        condition: `target.${gashBuff.name} < 5`,
      },
      amount: {
        value: 0.95,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'heal',
      condition: {
        kind: 'condition',
        condition: `target.${gashBuff.name} > 5`,
      },
      amount: {
        value: 0.1,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `target.${gashBuff.name} > 10`,
      },
      buff: finisherBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'finisherStacks',
      },
    },
    {
      kind: 'buffTarget',
      condition: {
        kind: 'condition',
        condition: `target.${gashBuff.name} > 20`,
      },
      buff: finisherDebuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'finisherDebuffStacks',
      },
    },
  ],
};

const finisherPlus: ArtefactTechnique = {
  icon: finisherIcon,
  tooltip: `Deal {damage.amount}.<br>If <name>${gashBuff.name}</name> stacks are greater than <num>5</num> heal for {heal.amount}.<br>If <name>${gashBuff.name}</name> stacks are greater than <num>10</num> gain {buffSelf.amount} of {buffSelf.buff}.<br>If <name>${gashBuff.name}</name> stacks are greater than <num>20</num> inflict {buffTarget.amount} of {buffTarget.buff}.`,
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'condition',
        condition: `target.${gashBuff.name} < 5`,
      },
      amount: {
        value: 1.0,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'heal',
      condition: {
        kind: 'condition',
        condition: `target.${gashBuff.name} > 5`,
      },
      amount: {
        value: 0.12,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `target.${gashBuff.name} > 10`,
      },
      buff: finisherBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'finisherStacks',
      },
    },
    {
      kind: 'buffTarget',
      condition: {
        kind: 'condition',
        condition: `target.${gashBuff.name} > 20`,
      },
      buff: finisherDebuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'finisherDebuffStacks',
      },
    },
  ],
};

const finisherS: ArtefactTechnique = {
  icon: finisherIcon,
  tooltip: `Deal {damage.amount}.<br>If <name>${gashBuff.name}</name> stacks are greater than <num>5</num> heal for {heal.amount}.<br>If <name>${gashBuff.name}</name> stacks are greater than <num>10</num> gain {buffSelf.amount} of {buffSelf.buff}.<br>If <name>${gashBuff.name}</name> stacks are greater than <num>20</num> inflict {buffTarget.amount} of {buffTarget.buff}.`,
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'condition',
        condition: `target.${gashBuff.name} < 5`,
      },
      amount: {
        value: 1.05,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'heal',
      condition: {
        kind: 'condition',
        condition: `target.${gashBuff.name} > 5`,
      },
      amount: {
        value: 0.14,
        stat: 'artefactpower',
        upgradeKey: 'heal',
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `target.${gashBuff.name} > 10`,
      },
      buff: finisherBuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'finisherStacks',
      },
    },
    {
      kind: 'buffTarget',
      condition: {
        kind: 'condition',
        condition: `target.${gashBuff.name} > 20`,
      },
      buff: finisherDebuff,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'finisherDebuffStacks',
      },
    },
  ],
};

export const yichanKama: ArtefactItem = {
  kind: 'artefact',
  techniques: [gash, barrier, barrier, barrier, gash, barrier, barrier, finisher],
  name: 'Yichan Kama',
  description:
    'The mass produced weapons of the Lin empire, with its signature simple design and sleek blade. Despite the novice air of the weapon, in the hands of the elite Meteor Troop directly under the emperor, these weapons reaped the lives of countless beasts and cultivators alike.',
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const yichanKamaPlus: ArtefactItem = {
  kind: 'artefact',
  techniques: [
    gashPlus,
    barrierPlus,
    barrierPlus,
    barrierPlus,
    gashPlus,
    barrierPlus,
    barrierPlus,
    finisherPlus,
  ],
  name: 'Yichan Kama+',
  description:
    'The mass produced weapons of the Lin empire, with its signature simple design and sleek blade. Despite the novice air of the weapon, in the hands of the elite Meteor Troop directly under the emperor, these weapons reaped the lives of countless beasts and cultivators alike.',
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const yichanKamaS: ArtefactItem = {
  kind: 'artefact',
  techniques: [gashS, barrierS, barrierS, barrierS, gashS, barrierS, barrierS, finisherS],
  name: 'Yichan Kama S',
  description:
    'The mass produced weapons of the Lin empire, with its signature simple design and sleek blade. Despite the novice air of the weapon, in the hands of the elite Meteor Troop directly under the emperor, these weapons reaped the lives of countless beasts and cultivators alike.',
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    alchemical: harmonyStatUpgrade('barrier', 'Artefact Technique Barrier'),
    inscription: harmonyStatUpgrade('heal', 'Artefact Technique Healing'),
    resonance: harmonyStacksStep('gashStacks', gashBuff.name, 13),
    // Three stacks per payoff, so a fourth is a third more: six tiers.
    enhancingEcho: harmonyStacksStep('finisherStacks', finisherBuff.name, 6),
    eccentricDecree: harmonyStacksStep('finisherDebuffStacks', finisherDebuff.name, 6),
  },
};

export const yichanKamas = [yichanKama, yichanKamaPlus, yichanKamaS];
