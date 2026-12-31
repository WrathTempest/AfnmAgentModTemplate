import { EventStep } from '../../types';
import {
  beastWavesAssisted,
  beastWavesAssistedTrophyUnlocked,
  beastWavesMonth,
} from '../flags/monthFlags';
import { xidianOutpostDestroyedFlag } from '../quests/fallenStarDevastation/questFlags';

export const beastWavesAssistTrophySteps: EventStep[] = [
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
            flag: beastWavesAssisted,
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
            flag: beastWavesAssisted,
            value: `${beastWavesAssisted} + 1`,
            global: true,
          },
        ],
      },
    ],
  },
  {
    kind: 'flag',
    flag: beastWavesAssistedTrophyUnlocked,
    condition: `${beastWavesAssisted} >= 6`,
    value: `1`,
    global: true,
  },
  {
    kind: 'flag',
    flag: beastWavesAssistedTrophyUnlocked,
    condition: `${beastWavesAssisted} >= 5 && ${xidianOutpostDestroyedFlag} == 1`,
    value: `1`,
    global: true,
  },
];
