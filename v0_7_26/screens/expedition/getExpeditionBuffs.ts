import { Buff, Realm, RealmProgress } from '../../types';
import { getExpectedPlayerPower } from '../../util/getExpectedPlayerPower';

export function expeditionBuffs(
  realm: Realm,
  realmProgress: RealmProgress,
  chosenAffinity: string,
): Omit<Buff, 'name' | 'icon'>[] {
  return [
    {
      afterTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: Math.floor(getExpectedPlayerPower(`${realm}`, `${realmProgress}`) * 0.75),
            stat: undefined,
          },
        },
      ],
      canStack: false,
      stats: undefined,
      onRoundEffects: [],
      stacks: 1,
    },
    {
      afterTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: Math.floor(getExpectedPlayerPower(`${realm}`, `${realmProgress}`) * 1.2),
            stat: undefined,
          },
          damageType: 'disruption',
        },
      ],
      canStack: false,
      stats: undefined,
      onRoundEffects: [],
      stacks: 1,
    },
    {
      afterTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: Math.floor(getExpectedPlayerPower(`${realm}`, `${realmProgress}`) * 0.6),
            stat: undefined,
          },
          damageType: 'corrupt',
        },
      ],
      canStack: false,
      stats: undefined,
      onRoundEffects: [],
      stacks: 1,
    },
    {
      afterTechniqueEffects: [],
      onRoundStartEffects: [
        {
          kind: 'barrier',
          amount: {
            value: Math.floor(getExpectedPlayerPower(`${realm}`, `${realmProgress}`) * 0.8),
            stat: undefined,
          },
        },
      ],
      canStack: false,
      stats: undefined,
      onRoundEffects: [],
      stacks: 1,
    },
    {
      afterTechniqueEffects: [
        {
          kind: 'barrier',
          amount: {
            value: Math.floor(getExpectedPlayerPower(`${realm}`, `${realmProgress}`) * 0.075),
            stat: undefined,
          },
        },
      ],
      onRoundStartEffects: [],
      canStack: false,
      stats: undefined,
      onRoundEffects: [],
      stacks: 1,
    },
    {
      afterTechniqueEffects: [
        {
          kind: 'heal',
          amount: {
            value: 0.1,
            stat: 'maxhp',
          },
        },
      ],
      canStack: false,
      stats: undefined,
      onRoundEffects: [],
      stacks: 1,
    },
    {
      canStack: false,
      stats: {
        [`${chosenAffinity}Boost`]: {
          value: 10,
          stat: undefined,
        },
      },
      stacks: 1,
    },
    {
      canStack: false,
      stats: {
        damageBoost: {
          value: 10,
          stat: undefined,
        },
      },
      stacks: 1,
    },
    {
      canStack: false,
      stats: {
        healingBoost: {
          value: 10,
          stat: undefined,
        },
      },
      stacks: 1,
    },
    {
      canStack: false,
      stats: {
        barrierBoost: {
          value: 10,
          stat: undefined,
        },
      },
      stacks: 1,
    },
  ];
}
