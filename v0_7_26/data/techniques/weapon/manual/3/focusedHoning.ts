import { Technique } from '../../../../../types';
import { flag } from '../../../../../util/flag';
import { createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';
import { dancingWeaponFlag, metalShard, temperedTrigger } from '../../weapon';
import focusedHoningIconAsset from '../../../../../assets/techniques/weapon/FocusedHoning.png';

export const focusedHoning: Technique = {
  vfxPriority: 'featured',
  name: 'Focused Honing',
  icon: focusedHoningIconAsset,
  type: 'weapon',
  realm: 'qiCondensation',
  disableCrystalDrop: true,
  costs: [
    {
      buff: metalShard,
      amount: 6,
    },
  ],
  tooltip: `<name>Temper</name> your <name>Dancing Weapons</name> {trigger.amount} times. If you have <num>4</num> or more <name>Dancing Weapons</name> also gain {buffSelf.buff}`,
  effects: [
    {
      kind: 'trigger',
      triggerKey: temperedTrigger,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'temperingCount',
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `${flag(dancingWeaponFlag)} >= 4`,
      },
      buff: {
        name: 'Sharpened Arsenal',
        icon: focusedHoningIconAsset,
        canStack: false,
        stats: {
          weaponBoost: {
            value: 30,
            stat: undefined,
            upgradeKey: 'weaponBoost',
          },
        },
        stacks: 1,
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    temperingCount: createUpgradeMapSimple(
      'temperingCount',
      'empowered',
      `Increase <name>Temper</name> amount by <num>{change}</num>`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: undefined,
        incandescent: undefined,
        transcendent: 1,
      },
    ),
    weaponBoost: createUpgradeMapSimple(
      'weaponBoost',
      'resplendent',
      `Increase <name>Weapon Boost</name> by a further <num>{change}</num>`,
      false,
      {
        mundane: undefined,
        qitouched: 2,
        empowered: 4,
        resplendent: 6,
        incandescent: 8,
        transcendent: 10,
      },
    ),
  },
};
