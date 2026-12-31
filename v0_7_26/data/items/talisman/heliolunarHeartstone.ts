import { TalismanItem } from '../../../types/item';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { moonlight, sunlight } from '../../techniques/celestial/celestial';
import {
  heliolunarEclipseheart,
  heliolunarEclipseheartPlus,
  heliolunarEclipseheartS,
} from './heliolunarEclipseheart';

import icon from '../../../assets/item/talisman/heliolunarHeartstone.png';

export const heliolunarHeartstone: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Heliolunar Heartstone',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `At the end of the round:
        <br />
        If you have no <name>Moonlight</name> lose <num>15%</num> of your health as <name>True Damage</name> and gain <num>1</num> stack of <name>Moonlight</name>.
        <br />
        If you have no <name>Sunlight</name> lose <num>15%</num> of your health as <name>True Damage</name> and gain <num>1</num> stack of <name>Sunlight</name>.`,
        onRoundEffects: [
          {
            kind: 'damageSelf',
            condition: {
              kind: 'condition',
              condition: `${moonlight.name} == 0`,
            },
            amount: {
              value: 0.15,
              stat: 'maxhp',
            },
            damageType: 'true',
          },
          {
            kind: 'damageSelf',
            condition: {
              kind: 'condition',
              condition: `${sunlight.name} == 0`,
            },
            amount: {
              value: 0.15,
              stat: 'maxhp',
            },
            damageType: 'true',
          },
          {
            kind: 'buffSelf',
            buff: moonlight,
            condition: {
              kind: 'condition',
              condition: `${moonlight.name} == 0`,
            },
            amount: {
              value: 1,
              stat: undefined,
            },
          },
          {
            kind: 'buffSelf',
            buff: sunlight,
            condition: {
              kind: 'condition',
              condition: `${sunlight.name} == 0`,
            },
            amount: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        onRoundStartEffects: [],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Heliolunar Heartstone',
  description:
    "The Heliolunar Heartstone, crafted in the memory of Emperor Lu Bu Lin's century-long journey beyond the clouds, pulses with the raw power of sun and stars. Those who master the Heartstone may glimpse fragments of a cosmic wisdom, but beware, the same celestial knowledge that elevated the Emperor to unparalleled power also left him forever changed, his gaze fixed on some unknowable point beyond the firmament.",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
};

export const heliolunarHeartstonePlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Heliolunar Heartstone+',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `At the end of the round:
        <br />
        If you have no <name>Moonlight</name> lose <num>15%</num> of your health as <name>True Damage</name> and gain {buffSelf.amount} of <name>Moonlight</name>.
        <br />
        If you have no <name>Sunlight</name> lose <num>15%</num> of your health as <name>True Damage</name> and gain {buffSelf.amount} of <name>Sunlight</name>.`,
        onRoundEffects: [
          {
            kind: 'damageSelf',
            condition: {
              kind: 'condition',
              condition: `${moonlight.name} == 0`,
            },
            amount: {
              value: 0.15,
              stat: 'maxhp',
            },
            damageType: 'true',
          },
          {
            kind: 'damageSelf',
            condition: {
              kind: 'condition',
              condition: `${sunlight.name} == 0`,
            },
            amount: {
              value: 0.15,
              stat: 'maxhp',
            },
            damageType: 'true',
          },
          {
            kind: 'buffSelf',
            buff: moonlight,
            condition: {
              kind: 'condition',
              condition: `${moonlight.name} == 0`,
            },
            amount: {
              value: 2,
              stat: undefined,
            },
          },
          {
            kind: 'buffSelf',
            buff: sunlight,
            condition: {
              kind: 'condition',
              condition: `${sunlight.name} == 0`,
            },
            amount: {
              value: 2,
              stat: undefined,
            },
          },
        ],
        onRoundStartEffects: [],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Heliolunar Heartstone+',
  description:
    "The Heliolunar Heartstone, crafted in the memory of Emperor Lu Bu Lin's century-long journey beyond the clouds, pulses with the raw power of sun and stars. Those who master the Heartstone may glimpse fragments of a cosmic wisdom, but beware, the same celestial knowledge that elevated the Emperor to unparalleled power also left him forever changed, his gaze fixed on some unknowable point beyond the firmament.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
};

export const heliolunarHeartstoneS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Heliolunar Heartstone S',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `At the end of the round:
        <br />
        If you have no <name>Moonlight</name> lose {[0].amount.percent} of your health as <name>True Damage</name> and gain {[2].amount} of <name>Moonlight</name>.
        <br />
        If you have no <name>Sunlight</name> lose {[1].amount.percent} of your health as <name>True Damage</name> and gain {[3].amount} of <name>Sunlight</name>.`,
        onRoundEffects: [
          {
            kind: 'damageSelf',
            condition: {
              kind: 'condition',
              condition: `${moonlight.name} == 0`,
            },
            amount: {
              value: 0.15,
              stat: 'maxhp',
              upgradeKey: 'moonHealth',
            },
            damageType: 'true',
          },
          {
            kind: 'damageSelf',
            condition: {
              kind: 'condition',
              condition: `${sunlight.name} == 0`,
            },
            amount: {
              value: 0.15,
              stat: 'maxhp',
              upgradeKey: 'sunHealth',
            },
            damageType: 'true',
          },
          {
            kind: 'buffSelf',
            buff: moonlight,
            condition: {
              kind: 'condition',
              condition: `${moonlight.name} == 0`,
            },
            amount: {
              value: 3,
              stat: undefined,
              upgradeKey: 'moonStack',
            },
          },
          {
            kind: 'buffSelf',
            buff: sunlight,
            condition: {
              kind: 'condition',
              condition: `${sunlight.name} == 0`,
            },
            amount: {
              value: 3,
              stat: undefined,
              upgradeKey: 'sunStack',
            },
          },
        ],
        onRoundStartEffects: [],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Heliolunar Heartstone S',
  description:
    "The Heliolunar Heartstone, crafted in the memory of Emperor Lu Bu Lin's century-long journey beyond the clouds, pulses with the raw power of sun and stars. Those who master the Heartstone may glimpse fragments of a cosmic wisdom, but beware, the same celestial knowledge that elevated the Emperor to unparalleled power also left him forever changed, his gaze fixed on some unknowable point beyond the firmament.",
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  upgradeHarmonies: {
    alchemical: harmonyStacksStep('moonStack', 'Moonlight', 6),
    resonance: harmonyStacksStep('sunStack', 'Sunlight', 6),
    forge: harmonyStatUpgrade('moonHealth', 'Moonlight Health', {
        percent: -20,
        tooltip:
          'Reduce the <name>Moonlight</name> <name>Health</name> cost by <num>{change}%</num>',
      }),
    inscription: harmonyStatUpgrade('sunHealth', 'Sunlight Health', {
        percent: -20,
        tooltip:
          'Reduce the <name>Sunlight</name> <name>Health</name> cost by <num>{change}%</num>',
      }),
  },
};

export const heliolunarHeartstoneUV: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Heliolunar Heartstone U (V)',
        icon,
        canStack: false,
        stats: undefined,
        tooltip: `At the end of the round:
        <br />
        If you have no <name>Moonlight</name> lose {[0].amount.percent} of your health as <name>True Damage</name> and gain {[2].amount} of <name>Moonlight</name>.
        <br />
        If you have no <name>Sunlight</name> lose {[1].amount.percent} of your health as <name>True Damage</name> and gain {[3].amount} of <name>Sunlight</name>.`,
        onRoundEffects: [
          {
            kind: 'damageSelf',
            condition: {
              kind: 'condition',
              condition: `${moonlight.name} == 0`,
            },
            amount: {
              value: 0.15,
              stat: 'maxhp',
              upgradeKey: 'moonHealth',
            },
            damageType: 'true',
          },
          {
            kind: 'damageSelf',
            condition: {
              kind: 'condition',
              condition: `${sunlight.name} == 0`,
            },
            amount: {
              value: 0.15,
              stat: 'maxhp',
              upgradeKey: 'sunHealth',
            },
            damageType: 'true',
          },
          {
            kind: 'buffSelf',
            buff: moonlight,
            condition: {
              kind: 'condition',
              condition: `${moonlight.name} == 0`,
            },
            amount: {
              value: 4,
              stat: undefined,
              upgradeKey: 'moonStack',
            },
          },
          {
            kind: 'buffSelf',
            buff: sunlight,
            condition: {
              kind: 'condition',
              condition: `${sunlight.name} == 0`,
            },
            amount: {
              value: 4,
              stat: undefined,
              upgradeKey: 'sunStack',
            },
          },
        ],
        onRoundStartEffects: [],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Heliolunar Heartstone U (V)',
  description:
    "The Heliolunar Heartstone, crafted in the memory of Emperor Lu Bu Lin's century-long journey beyond the clouds, pulses with the raw power of sun and stars. Those who master the Heartstone may glimpse fragments of a cosmic wisdom, but beware, the same celestial knowledge that elevated the Emperor to unparalleled power also left him forever changed, his gaze fixed on some unknowable point beyond the firmament.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: heliolunarHeartstoneS,
  upgradeHarmonies: heliolunarHeartstoneS.upgradeHarmonies,
};

export const heliolunarHeartstones = [
  heliolunarHeartstone,
  heliolunarHeartstonePlus,
  heliolunarHeartstoneS,
  heliolunarHeartstoneUV,
  heliolunarEclipseheart,
  heliolunarEclipseheartPlus,
  heliolunarEclipseheartS,
];
