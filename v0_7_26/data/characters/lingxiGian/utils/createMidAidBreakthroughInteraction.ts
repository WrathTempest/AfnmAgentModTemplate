import { Realm } from '../../../../types';
import { bottleneckBreakthroughPillPlusMap } from '../../../items/breakthrough/bottleneck';
import { createAidBreakthroughInteraction } from './createAidBreakthroughInteraction';

export const createMidAidBreakthroughInteraction = (realm: Realm, nextMonthFlag: string) =>
  createAidBreakthroughInteraction(
    nextMonthFlag,
    `"You wish to help me break through? Fine, if you insist. Bring me a bottleneck pill."`,
    [
      {
        item: {
          name: bottleneckBreakthroughPillPlusMap[realm].name,
        },
        amount: 1,
      },
    ],
  );
