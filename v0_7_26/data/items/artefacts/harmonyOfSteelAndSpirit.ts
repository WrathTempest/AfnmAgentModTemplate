import { weaponVfx } from '../../vfx/techniques/weapon';
import {
  ArtefactItem,
  ArtefactTechnique,
  Buff,
  expectedArtefactPowerPerMeridian,
} from '../../../types';
import {
  harmonyStacksStep,
  harmonyStatStep,
  harmonyStatUpgrade,
} from '../../../util/harmonyUpgradeHelpers';
import { getScaledStat } from '../../../util/entityUtils';
import { flag } from '../../../util/flag';
import { metalShard } from '../../techniques/weapon/weapon';
import attackIcon from '../../../assets/item/artefact/techniques/icon10.png';
import buffIcon from '../../../assets/item/artefact/techniques/icon16.png';
import icon from '../../../assets/item/artefact/harmonyOfSteelAndSpirit.png';
import { bloodCorruption } from '../../techniques/blood/blood';

const corruptionBuff: Buff = {
  name: 'Artefact Infusion',
  icon: buffIcon,
  canStack: true,
  stats: {
    artefactpower: {
      value: getScaledStat('coreFormation', 'Late', expectedArtefactPowerPerMeridian) * 0.12,
      stat: undefined,
      scaling: 'stacks',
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

const attack: ArtefactTechnique = {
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

const corruptionBuffPlus: Buff = {
  name: 'Artefact Infusion+',
  icon: buffIcon,
  canStack: true,
  stats: {
    artefactpower: {
      value: getScaledStat('coreFormation', 'Late', expectedArtefactPowerPerMeridian) * 0.175,
      stat: undefined,
      scaling: 'stacks',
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

const attackPlus: ArtefactTechnique = {
  icon: attackIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.45,
        stat: 'artefactpower',
      },
    },
  ],
};

const corruptionBuffS: Buff = {
  name: 'Artefact Infusion S',
  icon: buffIcon,
  canStack: true,
  stats: {
    artefactpower: {
      value: getScaledStat('coreFormation', 'Late', expectedArtefactPowerPerMeridian) * 0.215,
      stat: undefined,
      scaling: 'stacks',
      upgradeKey: 'artefactPower',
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

const attackS: ArtefactTechnique = {
  icon: attackIcon,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.6,
        stat: 'artefactpower',
        upgradeKey: 'damage',
      },
    },
  ],
};

const compare: ArtefactTechnique = {
  icon: buffIcon,
  tooltip: `If you have more <name>${metalShard.name}s</name> than <name>${bloodCorruption.name}</name>, consume up to {consumeSelf.max} to deal {damage.amount} damage per <name>${metalShard.name}</name> consumed.
  <br />
  If you have more <name>${bloodCorruption.name}</name> than <name>${metalShard.name}s</name>, gain <name>${corruptionBuff.name}</name>.`,
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'condition',
        condition: `${flag(metalShard.name)} > ${flag(bloodCorruption.name)}`,
      },
      amount: {
        value: 0.25,
        stat: 'artefactpower',
        scaling: metalShard.name,
        scalingMax: {
          value: 10,
          stat: undefined,
        },
      },
    },
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'condition',
        condition: `${flag(metalShard.name)} > ${flag(bloodCorruption.name)}`,
      },
      buff: metalShard,
      amount: {
        value: 1,
        stat: undefined,
        scaling: metalShard.name,
        max: {
          value: 10,
          stat: undefined,
        },
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `${flag(bloodCorruption.name)} > ${flag(metalShard.name)}`,
      },
      buff: corruptionBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const comparePlus: ArtefactTechnique = {
  icon: buffIcon,
  tooltip: `If you have more <name>${metalShard.name}s</name> than <name>${bloodCorruption.name}</name>, consume up to {consumeSelf.max} to deal {damage.amount} damage per <name>${metalShard.name}</name> consumed.
  <br />
  If you have more <name>${bloodCorruption.name}</name> than <name>${metalShard.name}s</name>, gain <name>${corruptionBuffPlus.name}</name>.`,
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'condition',
        condition: `${flag(metalShard.name)} > ${flag(bloodCorruption.name)}`,
      },
      amount: {
        value: 0.375,
        stat: 'artefactpower',
        scaling: metalShard.name,
        scalingMax: {
          value: 15,
          stat: undefined,
        },
      },
    },
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'condition',
        condition: `${flag(metalShard.name)} > ${flag(bloodCorruption.name)}`,
      },
      buff: metalShard,
      amount: {
        value: 1,
        stat: undefined,
        scaling: metalShard.name,
        max: {
          value: 15,
          stat: undefined,
        },
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `${flag(bloodCorruption.name)} > ${flag(metalShard.name)}`,
      },
      buff: corruptionBuffPlus,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const compareS: ArtefactTechnique = {
  icon: buffIcon,
  tooltip: `If you have more <name>${metalShard.name}s</name> than <name>${bloodCorruption.name}</name>, consume up to {consumeSelf.max} to deal {damage.amount} damage per <name>${metalShard.name}</name> consumed.
  <br />
  If you have more <name>${bloodCorruption.name}</name> than <name>${metalShard.name}s</name>, gain {buffSelf.amount} of <name>${corruptionBuffS.name}</name>.`,
  effects: [
    {
      kind: 'damage',
      condition: {
        kind: 'condition',
        condition: `${flag(metalShard.name)} > ${flag(bloodCorruption.name)}`,
      },
      amount: {
        value: 0.45,
        stat: 'artefactpower',
        upgradeKey: 'damage',
        scaling: metalShard.name,
        scalingMax: {
          value: 20,
          stat: undefined,
          upgradeKey: 'maxHits',
        },
      },
    },
    {
      kind: 'consumeSelf',
      condition: {
        kind: 'condition',
        condition: `${flag(metalShard.name)} > ${flag(bloodCorruption.name)}`,
      },
      buff: metalShard,
      amount: {
        value: 1,
        stat: undefined,
        scaling: metalShard.name,
        max: {
          value: 20,
          stat: undefined,
          upgradeKey: 'maxHits',
        },
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `${flag(bloodCorruption.name)} > ${flag(metalShard.name)}`,
      },
      buff: corruptionBuffS,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
};

export const harmonyOfSteelAndSpirit: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [attack, compare, attack, attack, compare, attack],
  name: 'Harmony of Steel and Spirit',
  description:
    'This artefact utilizes the predominant qi of the user to execute abilities in line with their current actions. The ancient Azurite searched for ways to fuse their new arts with the power of their blood. Such research was considered the height of taboo, yet secret groups still pushed on, risking death if they were ever discovered.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const harmonyOfSteelAndSpiritPlus: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [attackPlus, comparePlus, attackPlus, attackPlus, comparePlus, attackPlus],
  name: 'Harmony of Steel and Spirit+',
  description:
    'This artefact utilizes the predominant qi of the user to execute abilities in line with their current actions. The ancient Azurite searched for ways to fuse their new arts with the power of their blood. Such research was considered the height of taboo, yet secret groups still pushed on, risking death if they were ever discovered.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const harmonyOfSteelAndSpiritS: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [attackS, compareS, attackS, attackS, compareS, attackS],
  name: 'Harmony of Steel and Spirit S',
  description:
    'This artefact utilizes the predominant qi of the user to execute abilities in line with their current actions. The ancient Azurite searched for ways to fuse their new arts with the power of their blood. Such research was considered the height of taboo, yet secret groups still pushed on, risking death if they were ever discovered.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    alchemical: harmonyStatUpgrade('artefactPower', 'Artefact Power', {
      threshold: 4,
      tooltip: 'Increase <name>Artefact Power</name> granted per stack by <num>{change}%</num>',
    }),
    eccentricDecree: harmonyStatStep('maxHits', 'Metal Shards', 8, {
      step: 10,
      tooltip:
        'Increase maximum <name>Metal Shards</name> that can be consumed by <num>{change}</num>',
    }),
    forge: harmonyStatUpgrade('damage', 'Artefact Technique Damage'),
    resonance: harmonyStacksStep('stacks', corruptionBuffS.name, 13),
  },
};

export const harmonyOfSteelAndSpiritUV: ArtefactItem = {
  vfx: [weaponVfx],
  kind: 'artefact',
  techniques: [attackS, compareS, attackS, attackS, compareS, attackS, compareS],
  name: 'Harmony of Steel and Spirit U (V)',
  description:
    'This artefact utilizes the predominant qi of the user to execute abilities in line with their current actions. The ancient Azurite searched for ways to fuse their new arts with the power of their blood. Such research was considered the height of taboo, yet secret groups still pushed on, risking death if they were ever discovered.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: harmonyOfSteelAndSpiritS,
  upgradeHarmonies: harmonyOfSteelAndSpiritS.upgradeHarmonies,
};

export const harmonyOfSteelAndSpirits = [
  harmonyOfSteelAndSpirit,
  harmonyOfSteelAndSpiritPlus,
  harmonyOfSteelAndSpiritS,
  harmonyOfSteelAndSpiritUV,
];
