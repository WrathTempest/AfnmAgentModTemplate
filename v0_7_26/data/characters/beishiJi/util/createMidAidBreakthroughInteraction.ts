import { Realm } from '../../../../types';
import { bottleneckBreakthroughPillPlusMap } from '../../../items/breakthrough/bottleneck';
import { createAidBreakthroughInteraction } from './createAidBreakthroughInteraction';

export const createMidAidBreakthroughInteraction = (realm: Realm, nextMonthFlag: string) =>
  createAidBreakthroughInteraction(
    nextMonthFlag,
    `"Hey, {forename}. You want to help me break through? Even after all you've helped me with, you still want to do more...? I can't keep accepting so much, but a bottleneck pill <i>is</i> something I really need right now."`,
    [
      {
        item: {
          name: bottleneckBreakthroughPillPlusMap[realm].name,
        },
        amount: 1,
      },
    ],
  );
