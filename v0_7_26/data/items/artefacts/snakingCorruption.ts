import { whipVfx } from '../../vfx/signatures/gapProfiles';
import { ArtefactItem, ArtefactTechnique, Buff } from '../../../types';
import { harmonyStatStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { shadowSickness } from '../../mine/shadowSickness';
import icon from '../../../assets/item/artefact/snakingCorruption.png';
import attackIcon from '../../../assets/item/artefact/techniques/icon5.png';
import debuffAttackIcon from '../../../assets/item/artefact/techniques/icon7.png';
import debuffIcon from '../../../assets/item/artefact/techniques/icon15.png';

const inflictDebuff: Buff = {
  name: 'Twisted Corruption',
  icon: debuffIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 150,
        stat: undefined,
      },
    },
    weakness: {
      value: 2,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

const inflictDebuffPlus: Buff = {
  name: 'Twisted Corruption+',
  icon: debuffIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 150,
        stat: undefined,
      },
    },
    weakness: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

const inflictDebuffS: Buff = {
  name: 'Twisted Corruption S',
  icon: debuffIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 7,
      stat: undefined,
      scaling: 'stacks',
      upgradeKey: 'vuln',
      max: {
        value: 150,
        stat: undefined,
        upgradeKey: 'vulnMax',
      },
    },
    weakness: {
      value: 4,
      stat: undefined,
      scaling: 'stacks',
      upgradeKey: 'weak',
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

const inflictDebuffUV: Buff = {
  name: 'Twisted Corruption U (V)',
  icon: debuffIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 9,
      stat: undefined,
      scaling: 'stacks',
      upgradeKey: 'vuln',
      max: {
        value: 150,
        stat: undefined,
        upgradeKey: 'vulnMax',
      },
    },
    weakness: {
      value: 5,
      stat: undefined,
      scaling: 'stacks',
      upgradeKey: 'weak',
    },
  },
  onRoundEffects: [
    {
      kind: 'negate',
    },
  ],
  stacks: 1,
};

const attack: ArtefactTechnique = {
  icon: attackIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.28,
        stat: 'artefactpower',
      },
    },
  ],
};

const attackPlus: ArtefactTechnique = {
  icon: attackIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.35,
        stat: 'artefactpower',
      },
    },
  ],
};

const attackS: ArtefactTechnique = {
  icon: attackIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.41,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
  ],
};

const attackUV: ArtefactTechnique = {
  icon: attackIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.47,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
  ],
};

const imbuedAttack: ArtefactTechnique = {
  icon: debuffAttackIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.15,
        stat: 'artefactpower',
      },
    },
    {
      kind: 'buffTarget',
      buff: inflictDebuff,
      amount: {
        value: 1,
        stat: undefined,
        scaling: shadowSickness.name,
      },
    },
  ],
};

const imbuedAttackPlus: ArtefactTechnique = {
  icon: debuffAttackIcon,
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
      buff: inflictDebuffPlus,
      amount: {
        value: 1,
        stat: undefined,
        scaling: shadowSickness.name,
      },
    },
  ],
};

const imbuedAttackS: ArtefactTechnique = {
  icon: debuffAttackIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.25,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'buffTarget',
      buff: inflictDebuffS,
      amount: {
        value: 1,
        stat: undefined,
        scaling: shadowSickness.name,
        upgradeKey: 'sicknessStacks',
      },
    },
  ],
};

const imbuedAttackUV: ArtefactTechnique = {
  icon: debuffAttackIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.3,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
    {
      kind: 'buffTarget',
      buff: inflictDebuffUV,
      amount: {
        value: 1,
        stat: undefined,
        scaling: shadowSickness.name,
        upgradeKey: 'sicknessStacks',
      },
    },
  ],
};

export const snakingCorruption: ArtefactItem = {
  vfx: [whipVfx],
  kind: 'artefact',
  techniques: [imbuedAttack, attack, attack, imbuedAttack, attack, attack],
  name: 'Snaking Corruption',
  description: `This tainted whip is imbued with the corrupt and twisted qi found within the Nine Mountain Sect's mine. It channels the corrupt qi of the user into their foes, weakening them with ruthless efficiency. While considered by many to be an 'evil' weapon, this whip actually has no innate dark properties and as such, some researchers have attempted to glean how it so efficiently channels the corrupted qi, in hopes of emulating it on other artefacts.`,
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const snakingCorruptionPlus: ArtefactItem = {
  vfx: [whipVfx],
  kind: 'artefact',
  techniques: [imbuedAttackPlus, attackPlus, attackPlus, imbuedAttackPlus, attackPlus, attackPlus],
  name: 'Snaking Corruption+',
  description: `This tainted whip is imbued with the corrupt and twisted qi found within the Nine Mountain Sect's mine. It channels the corrupt qi of the user into their foes, weakening them with ruthless efficiency. While considered by many to be an 'evil' weapon, this whip actually has no innate dark properties and as such, some researchers have attempted to glean how it so efficiently channels the corrupted qi, in hopes of emulating it on other artefacts.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const snakingCorruptionS: ArtefactItem = {
  vfx: [whipVfx],
  kind: 'artefact',
  techniques: [imbuedAttackS, attackS, attackS, imbuedAttackS, attackS, attackS],
  name: 'Snaking Corruption S',
  description: `This tainted whip is imbued with the corrupt and twisted qi found within the Nine Mountain Sect's mine. It channels the corrupt qi of the user into their foes, weakening them with ruthless efficiency. While considered by many to be an 'evil' weapon, this whip actually has no innate dark properties and as such, some researchers have attempted to glean how it so efficiently channels the corrupted qi, in hopes of emulating it on other artefacts.`,
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('vuln', 'Vulnerability', {
      tooltip: 'Increase <name>Vulnerability</name> per stack by <num>{change}%</num>',
    }),
    forge: harmonyStatUpgrade('weak', 'Weakness', {
      tooltip: 'Increase <name>Weakness</name> per stack by <num>{change}%</num>',
    }),
    resonance: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    // One debuff stack per Shadow Sickness, so a second doubles the rate.
    enhancingEcho: harmonyStatStep('sicknessStacks', 'Shadow Sickness', 13, {
      step: 1,
      tooltip:
        'Increase the stacks inflicted per <name>Shadow Sickness</name> by <num>{change}</num>',
    }),
    inscription: harmonyStatUpgrade('vulnMax', 'Vulnerability', {
      tooltip: 'Increase maximum <name>Vulnerability</name> by <num>{change}%</num>',
    }),
  },
};

export const snakingCorruptionUV: ArtefactItem = {
  vfx: [whipVfx],
  kind: 'artefact',
  techniques: [
    imbuedAttackUV,
    attackUV,
    attackUV,
    imbuedAttackUV,
    attackUV,
    attackUV,
    imbuedAttackUV,
  ],
  name: 'Snaking Corruption U (V)',
  description: `This tainted whip is imbued with the corrupt and twisted qi found within the Nine Mountain Sect's mine. It channels the corrupt qi of the user into their foes, weakening them with ruthless efficiency. While considered by many to be an 'evil' weapon, this whip actually has no innate dark properties and as such, some researchers have attempted to glean how it so efficiently channels the corrupted qi, in hopes of emulating it on other artefacts.`,
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: snakingCorruptionS,
  upgradeHarmonies: snakingCorruptionS.upgradeHarmonies,
};

export const snakingCorruptions = [
  snakingCorruption,
  snakingCorruptionPlus,
  snakingCorruptionS,
  snakingCorruptionUV,
];
