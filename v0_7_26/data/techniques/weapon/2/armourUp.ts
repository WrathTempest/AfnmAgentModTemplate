import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { metalShard } from '../weapon';

import icon from '../../../../assets/techniques/weapon/armourUp.png';
import overlay from '../../../../assets/techniques/weapon/armourUpOverlay.png';
import { createUpgradeMapSimple } from '../../mastery/createUpgradeMap';

const armourUpBuff: Buff = {
  name: 'Armour Up',
  icon: icon,
  canStack: true,
  type: 'weapon',
  stats: {
    protection: {
      value: 20,
      stat: undefined,
      scaling: 'stacks',
      upgradeKey: 'protectionBuff',
      max: {
        value: 400,
        stat: undefined,
      },
    },
    barrierMitigation: {
      value: 1,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 20,
        stat: undefined,
        upgradeKey: 'barrierMitigation',
      },
    },
  },
  stacks: 1,
  combatImage: {
    position: 'overlay',
    image: overlay,
    baseOpacity: 0.1,
    stacksOpacity: 0.05,
  },
};

export const armourUp: Technique = {
  name: 'Armour Up',
  icon: icon,
  type: 'weapon',
  realm: 'meridianOpening',
  costs: [
    {
      buff: metalShard,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: armourUpBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    protectionBuff: createUpgradeMapSimple(
      'protectionBuff',
      'empowered',
      `Increase protection buff by <num>{change}</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: 4,
        resplendent: 7,
        incandescent: 10,
        transcendent: 13,
      },
      (value: number) => value,
    ),
    barrierMitigation: createUpgradeMapSimple(
      'barrierMitigation',
      'resplendent',
      `Increase barrier effectiveness cap by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 4,
        incandescent: 7,
        transcendent: 10,
      },
      (value: number) => value,
    ),
  },
};
