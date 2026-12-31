import { weaponVfx } from '../../vfx/techniques/weapon';
import { ArtefactItem, ArtefactTechnique, Buff } from '../../../types';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import attackIcon from '../../../assets/item/artefact/techniques/icon8.png';
import consumeIcon from '../../../assets/item/artefact/techniques/icon9.png';

import { qiVial } from '../../techniques/none/immortalFang/qiVial';

import icon from '../../../assets/item/artefact/breakerMallet.png';

const buff: Buff = {
  name: 'Breaker Charge',
  icon,
  canStack: false,
  stats: {
    artefactpower: {
      value: 0.15,
      stat: 'artefactpower',
      upgradeKey: 'artefactPower',
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

const loadCharge: ArtefactTechnique = {
  icon: consumeIcon,
  tooltip:
    'If you have at least <num>{[0].condition.count}</num> stacks of <name>Qi Vial</name>, then consume <num>{[0].condition.count}</num> and gain {buffSelf.amount} of <name>{buffSelf.buff}</name>.',
  effects: [
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: qiVial,
        count: 3,
        mode: 'more',
        upgradeKey: 'vialReq',
      },
      buff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'buff',
        buff: qiVial,
        count: 3,
        mode: 'more',
        upgradeKey: 'vialReq',
      },
      buff: qiVial,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'vialReq',
      },
    },
  ],
};

const attack: ArtefactTechnique = {
  icon: attackIcon,
  tooltip: 'If you have a <name>Breaker Charge</name>, then deal {damage.amount} damage.',
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: buff,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 0.5,
        stat: 'artefactpower',
      },
    },
  ],
};

const attackPlus: ArtefactTechnique = {
  icon: attackIcon,
  tooltip: 'If you have a <name>Breaker Charge</name>, then deal {damage.amount} damage.',
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: buff,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 0.6,
        stat: 'artefactpower',
      },
    },
  ],
};

const attackS: ArtefactTechnique = {
  icon: attackIcon,
  tooltip: 'If you have a <name>Breaker Charge</name>, then deal {damage.amount} damage.',
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'buff',
        buff: buff,
        count: 1,
        mode: 'more',
      },
      amount: {
        value: 0.7,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
  ],
};

export const breakerMallet: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [loadCharge, attack, attack, attack, attack, attack],
  name: 'Breaker Mallet',
  description:
    'One of the key features of a Realmbreaker is its unparalleled resilience. The Breaker Mallet is a tool designed to counteract this, loading condensed qi into its formations to unleash a crushed flurry of attacks.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const breakerMalletPlus: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [loadCharge, attackPlus, attackPlus, attackPlus, attackPlus, attackPlus],
  name: 'Breaker Mallet+',
  description:
    'One of the key features of a Realmbreaker is its unparalleled resilience. The Breaker Mallet is a tool designed to counteract this, loading condensed qi into its formations to unleash a crushed flurry of attacks.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const breakerMalletS: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [loadCharge, attackS, attackS, attackS, attackS, attackS],
  name: 'Breaker Mallet S',
  description:
    'One of the key features of a Realmbreaker is its unparalleled resilience. The Breaker Mallet is a tool designed to counteract this, loading condensed qi into its formations to unleash a crushed flurry of attacks.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    alchemical: harmonyStatStep('vialReq', qiVial.name, 6, {
        step: -1,
        tooltip: `Reduce <name>${qiVial.name}</name> required by <num>1</num>`,
      }),
    forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    resonance: harmonyStatUpgrade('artefactPower', 'Artefact Power', {
        tooltip: `Increase <name>Artefact Power</name> granted by <name>${buff.name}</name> by <num>{change}%</num>`,
      }),
  },
};

export const breakerMallets = [breakerMallet, breakerMalletPlus, breakerMalletS];
