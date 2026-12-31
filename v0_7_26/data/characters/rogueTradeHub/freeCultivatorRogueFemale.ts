import { freeCultivatorRogueFemale1 } from '../generic/freeCultivatorRogueFemale1';
import { Character } from '../../../types';
import { bottleneckBreakthroughPillPlusMap } from '../../items/breakthrough/bottleneck';
import { insightPillSMap } from '../../items/pills/craftingPills/insightPill';
import { poolPillSMap } from '../../items/pills/craftingPills/poolPill';
import { toxinCleansingPillSMap } from '../../items/pills/craftingPills/toxinCleansingPill';
import { critChanceReagentMap } from '../../items/pills/craftingReagents/critChanceReagent';
import { poolCostReagentMap } from '../../items/pills/craftingReagents/poolCostReagent';
import { successChanceReagentMap } from '../../items/pills/craftingReagents/successChanceReagent';
import { rogueTradeHubName } from '../../locations/locationNames';

const characterName = 'freeCultivatorRogueFemale';

export const freeCultivatorRogueFemale: Character = {
  ...freeCultivatorRogueFemale1,
  gender: 'female',
  name: characterName,
  displayName: 'Free Cultivator',
  allegiance: undefined,
  bio: 'A female cultivator roaming the land. Her own efforts have taken her far, but she resides in the North Expanse now, so who can say if life is better now.',
  condition: '1',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'coreFormation',
      realmProgress: 'Late',
      stats: [],
      encounters: [],
      tradeInteraction: [
        {
          introSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"Thank you {Sir/Ma'am}! I was sent here after our village alchemist passed. We desperately need high grade breakthrough pills, our stocks have run out!"`,
            },
            {
              kind: 'speech',
              character: characterName,
              text: `"Stagnating is basically death for us, so I must return with supplies for my family and village."`,
            },
            {
              kind: 'speech',
              character: characterName,
              pose: 'offering',
              text: `"In return, I've brought many of the products our alchemist refined that we have in excess."`,
            },
          ],
          requestItems: [
            {
              item: bottleneckBreakthroughPillPlusMap.coreFormation,
              amount: 8,
            },
            {
              item: bottleneckBreakthroughPillPlusMap.coreFormation,
              amount: 9,
            },
            {
              item: bottleneckBreakthroughPillPlusMap.coreFormation,
              amount: 5,
            },
            {
              item: bottleneckBreakthroughPillPlusMap.coreFormation,
              amount: 12,
            },
            {
              item: bottleneckBreakthroughPillPlusMap.qiCondensation,
              amount: 18,
            },
            {
              item: bottleneckBreakthroughPillPlusMap.qiCondensation,
              amount: 23,
            },
            {
              item: bottleneckBreakthroughPillPlusMap.pillarCreation,
              amount: 1,
            },
            {
              item: bottleneckBreakthroughPillPlusMap.pillarCreation,
              amount: 3,
            },
          ],
          availableItems: [
            {
              item: insightPillSMap.pillarCreation,
              amount: 4,
            },
            {
              item: toxinCleansingPillSMap.pillarCreation,
              amount: 6,
            },
            {
              item: poolPillSMap.pillarCreation,
              amount: 2,
            },
            {
              item: successChanceReagentMap.pillarCreation,
              amount: 5,
            },
            {
              item: critChanceReagentMap.pillarCreation,
              amount: 4,
            },
            {
              item: poolCostReagentMap.pillarCreation,
              amount: 3,
            },
          ],
          acceptSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"Thank you, oh thank you so much. If I couldn't bring this back, I don't know how I'd face my neighbors, or even my own son..."`,
            },
            {
              kind: 'reputation',
              name: rogueTradeHubName,
              amount: '1',
              max: 'revered',
            },
          ],
          declineSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'worried',
              text: `"N-no? I- I see. I appreciate the time. I'll try elsewhere..."`,
            },
            {
              kind: 'exit',
            },
          ],
          cooldown: 3,
          condition: '1',
        },
      ],
      locations: [
        {
          condition: '1',
          kind: 'random',
          locations: [
            {
              location: '',
              duration: {
                min: 3,
                max: 4,
              },
            },
            {
              location: rogueTradeHubName,
              duration: {
                min: 4,
                max: 8,
              },
            },
          ],
        },
      ],
    },
  ],

};
