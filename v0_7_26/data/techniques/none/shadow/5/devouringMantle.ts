import type { Buff, Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/none/devouringMantle.png';
import { shadowSickness } from '../../../../mine/shadowSickness';
import { createPowerUpgradeMap } from '../../../mastery/createUpgradeMap';

export const devouringMantleBuff: Buff = {
  name: 'Devouring Mantle',
  icon,
  canStack: false,
  isDroplet: true,
  stacks: 1,
  stats: undefined,
  initialState: { storedHealing: '0' },
  stateTooltip: 'Stored healing: <num>{storedHealing}</num>',
  tooltip:
    'At the end of each round, gain {round.buffSelf.amount} of {round.buffSelf.buff}.<br/>After each technique, deal {damage.amount} damage per stack of <name>Shadow Sickness</name>.<br/>Each time you deal damage, store <num>3%</num> of it. When you take <name>Normal</name> or <name>Corrupt Damage</name> to your health, heal for the stored amount.',
  onRoundEffects: [
    { kind: 'buffSelf', buff: shadowSickness, amount: { value: 1, stat: undefined } },
  ],
  triggeredBuffEffects: [
    {
      trigger: 'damageDealt',
      triggerOnSelfTick: true,
      effects: [
        {
          kind: 'setState',
          key: 'storedHealing',
          mode: 'add',
          value: { value: 0.03, stat: undefined, eqn: 'damage' },
          cantUpgrade: true,
        },
      ],
    },
    {
      trigger: 'takeDamage-normal',
      effects: [
        { kind: 'heal', amount: { value: 1, stat: undefined, eqn: 'storedHealing' } },
        { kind: 'setState', key: 'storedHealing', value: { value: 0, stat: undefined } },
      ],
    },
    {
      trigger: 'takeDamage-corrupt',
      effects: [
        { kind: 'heal', amount: { value: 1, stat: undefined, eqn: 'storedHealing' } },
        { kind: 'setState', key: 'storedHealing', value: { value: 0, stat: undefined } },
      ],
    },
  ],
  afterTechniqueEffects: [
    {
      kind: 'damage',
      amount: { value: 0.1, stat: 'power', scaling: shadowSickness.name, upgradeKey: 'power' },
    },
  ],
};

export const devouringMantle: Technique = {
  name: 'Devouring Mantle',
  icon,
  type: 'none',
  noneType: 'Shadow',
  realm: 'pillarCreation',
  dropletCost: 3,
  maxInstances: 1,
  disableCrystalDrop: true,
  effects: [{ kind: 'buffSelf', buff: devouringMantleBuff, amount: { value: 1, stat: undefined } }],
  upgradeMasteries: { power: createPowerUpgradeMap('power', 'empowered') },
};
