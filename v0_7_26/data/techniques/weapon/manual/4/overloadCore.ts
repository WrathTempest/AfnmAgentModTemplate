import { Technique } from '../../../../../types';
import { flag } from '../../../../../util/flag';
import { createDamageUpgradeMap, createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import { metalShard, puppetFlag } from '../../weapon';
import { overloadCoreVfx } from '../../../../vfx/signatures/overloadCore';
import icon from '../../../../../assets/techniques/weapon/overloadCore.png';

export const overloadCore: Technique = {
  name: 'Overload Core',
  icon,
  type: 'weapon',
  realm: 'coreFormation',
  vfx: [overloadCoreVfx],
  vfxPriority: 'signature',
  vfxSacrificeGroup: puppetFlag,
  disableCrystalDrop: true,
  tooltip:
    "Break your <name>Puppet</name> with the lowest health. If one is broken, deal {damage.amount} damage and gain {buffSelf.amount} <name>Metal Shards</name>. Damage increases with the Puppet's remaining health, up to double at full health.",
  effects: [
    {
      kind: 'modifyBuffGroup',
      group: puppetFlag,
      mode: 'lowestHealth',
      amount: { value: -1, stat: undefined },
    },
    {
      kind: 'trigger',
      triggerKey: 'puppetDestroyed',
      amount: { value: 1, stat: undefined },
      condition: {
        kind: 'condition',
        condition: `original_${flag(puppetFlag)} > 0`,
      },
    },
    {
      kind: 'trigger',
      triggerKey: 'guardianDestroyed',
      amount: { value: 1, stat: undefined },
      condition: {
        kind: 'condition',
        condition: `original_${flag(puppetFlag)} > 0`,
      },
    },
    {
      kind: 'damage',
      amount: { value: 3, stat: 'power', upgradeKey: 'power', eqn: '1 + sacrificedHealthFraction' },
      condition: {
        kind: 'condition',
        condition: `original_${flag(puppetFlag)} > 0`,
      },
    },
    {
      kind: 'buffSelf',
      buff: metalShard,
      amount: { value: 4, stat: undefined, upgradeKey: 'shards' },
      condition: {
        kind: 'condition',
        condition: `original_${flag(puppetFlag)} > 0`,
      },
    },
  ],
  upgradeMasteries: {
    power: createDamageUpgradeMap('power', 'resplendent'),
    shards: createStacksUpgradeMap('shards', 'resplendent', metalShard.name, 1),
  },
};
