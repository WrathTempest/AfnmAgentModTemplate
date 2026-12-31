import { Realm } from '../../../../types';
import { bottleneckBreakthroughPillPlusMap } from '../../../items/breakthrough/bottleneck';
import { createAidBreakthroughInteraction } from './createAidBreakthroughInteraction';

export const createMidAidBreakthroughInteraction = (realm: Realm, nextMonthFlag: string) =>
  createAidBreakthroughInteraction(
    nextMonthFlag,
    `"Hey, {forename}. You want to help me break through? You know I will always accept help, it's hard to get cultivation resources outside of the sects! I just need a bottleneck pill to hurry me along."`,
    [
      {
        item: {
          name: bottleneckBreakthroughPillPlusMap[realm].name,
        },
        amount: 1,
      },
    ],
  );
