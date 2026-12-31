import { EventStep } from '../../types/event';
import { beastWavesBeaten, beastWavesMonth, beastWavesTrophyUnlocked } from '../flags/monthFlags';
import { xidianOutpostDestroyedFlag } from '../quests/fallenStarDevastation/questFlags';

export const beastWavesTrophySteps: EventStep[] = [
  {
    kind: 'conditional',
    branches: [
      {
        condition: `${beastWavesMonth} != month`,
        children: [
          {
            kind: 'flag',
            flag: beastWavesMonth,
            value: 'month',
            global: true,
          },
          {
            kind: 'flag',
            flag: beastWavesBeaten,
            value: '1',
            global: true,
          },
        ],
      },
      {
        condition: '1',
        children: [
          {
            kind: 'flag',
            flag: beastWavesBeaten,
            value: `${beastWavesBeaten} + 1`,
            global: true,
          },
        ],
      },
    ],
  },
  {
    kind: 'flag',
    flag: beastWavesTrophyUnlocked,
    condition: `${beastWavesBeaten} >= 6`,
    value: `1`,
    global: true,
  },
  {
    kind: 'flag',
    flag: beastWavesTrophyUnlocked,
    condition: `${beastWavesBeaten} >= 5 && ${xidianOutpostDestroyedFlag} == 1`,
    value: `1`,
    global: true,
  },
];
