import { Realm } from '../../../../types';
import {
  bottleneckBreakthroughPillMap,
  bottleneckBreakthroughPillPlusMap,
} from '../../../items/breakthrough/bottleneck';
import { createAidBreakthroughInteraction } from './createAidBreakthroughInteraction';

export const createEarlyAidBreakthroughInteraction = (realm: Realm, nextMonthFlag: string) =>
  createAidBreakthroughInteraction(
    nextMonthFlag,
    `"You wish to help me break through? Fine, if you insist. Bring me a bottleneck pill."`,
    [
      {
        item: {
          name: bottleneckBreakthroughPillMap[realm].name,
        },
        alternates: [{ name: bottleneckBreakthroughPillPlusMap[realm].name }],
        amount: 1,
      },
    ],
  );
