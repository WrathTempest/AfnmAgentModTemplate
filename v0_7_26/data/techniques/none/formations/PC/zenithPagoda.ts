import { formationVfx } from '../../../../vfx/techniques/formation';
import { Buff, Technique } from '../../../../../types';
import { flag } from '../../../../../util/flag';
import {
  formationCoreFlag,
  formationPartFlag,
} from '../../../../items/combatConsumables/formationParts/formationFlag';
import { formationTooltip } from '../../../../items/combatConsumables/formationParts/formationTooltip';
import { createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/item/combatConsumable/zenithCore.png';

const zenithDebuff: Buff = {
  name: 'Illusion Array',
  icon,
  canStack: true,
  stats: {
    weakness: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 150,
        stat: undefined,
      },
    },
    vulnerability: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 150,
        stat: undefined,
      },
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

const culminatedMightBuff: Buff = {
  vfx: [formationVfx],
  name: 'Formation: Zenith Pagoda',
  icon,
  buffType: 'Formation',
  buffTypeTooltip: formationTooltip,
  flag: formationPartFlag,
  isDroplet: true,
  combatImage: {
    image: icon,
    position: 'formation',
  },
  canStack: false,
  stats: undefined,
  tooltip: `Triggered effect scales with added <name>Formation Parts</name>.
  <br/><br/>
  <num>7</num> <name>Formation Parts</name>: Heal {heal.amount} health.
  <br/>
  <num>10</num> <name>Formation Parts</name>: Also inflict {damage.amount} damage.
  <br/>
  <num>13</num> <name>Formation Parts</name>: Also inflict {buffTarget.amount} of {buffTarget.buff}.`,
  triggeredBuffEffects: [
    {
      trigger: formationCoreFlag,
      effects: [
        {
          kind: 'heal',
          condition: {
            kind: 'condition',
            condition: `${flag(formationPartFlag)} >= 7`,
          },
          amount: {
            value: 1.8,
            stat: 'artefactpower',
            upgradeKey: 'heal',
          },
        },
        {
          kind: 'damage',
          condition: {
            kind: 'condition',
            condition: `${flag(formationPartFlag)} >= 10`,
          },
          amount: {
            value: 3,
            stat: 'artefactpower',
            upgradeKey: 'damage',
          },
        },
        {
          kind: 'buffTarget',
          condition: {
            kind: 'condition',
            condition: `${flag(formationPartFlag)} >= 13`,
          },
          buff: zenithDebuff,
          amount: {
            value: 1,
            stat: undefined,
            upgradeKey: `stacksInflicted`,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const zenithPagoda: Technique = {
  name: 'Zenith Pagoda',
  icon,
  type: 'none',
  realm: `pillarCreation`,
  noneType: 'Formation',
  dropletCost: 3,
  stanceRestriction: 'finisher',
  tooltip: `Add {buffSelf.buff} to your <name>Formation</name>.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: culminatedMightBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    heal: createUpgradeMapSimple(
      'heal',
      'empowered',
      'Increase heal by <num>{change}%</num>.',
      true,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: 0.1,
        resplendent: 0.2,
        incandescent: 0.3,
        transcendent: 0.4,
      },
      (change: number) => Math.floor(change * 100),
    ),
    damage: createUpgradeMapSimple(
      'damage',
      'empowered',
      'Increase damage by <num>{change}%</num>.',
      true,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: 0.1,
        resplendent: 0.2,
        incandescent: 0.3,
        transcendent: 0.4,
      },
      (change: number) => Math.floor(change * 100),
    ),
    stacksInflicted: createUpgradeMapSimple(
      'stacksInflicted',
      'incandescent',
      'Increase <name>Illusion Array</name> stacks inflicted by <num>{change}</num>.',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: undefined,
        incandescent: 1,
        transcendent: 2,
      },
      (change: number) => change,
    ),
  },
};
