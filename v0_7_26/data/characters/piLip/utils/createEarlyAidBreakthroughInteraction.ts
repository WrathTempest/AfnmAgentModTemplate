import { Realm } from '../../../../types';
import {
  bottleneckBreakthroughPillMap,
  bottleneckBreakthroughPillPlusMap,
} from '../../../items/breakthrough/bottleneck';
import { createAidBreakthroughInteraction } from './createAidBreakthroughInteraction';

export const createEarlyAidBreakthroughInteraction = (realm: Realm, nextMonthFlag: string) =>
  createAidBreakthroughInteraction(
    nextMonthFlag,
    `"Hey, {forename}. You want to help me break through? I feel slightly embarrassed at how far ahead of me you are, and I certainly wouldn't mind the help. I just need a bottleneck pill to hurry me along."`,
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
