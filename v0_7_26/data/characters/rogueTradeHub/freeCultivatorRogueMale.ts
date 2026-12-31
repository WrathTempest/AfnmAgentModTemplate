import { freeCultivatorRogueMale3 } from '../generic/freeCultivatorRogueMale3';
import { Character } from '../../../types';
import { bottleneckBreakthroughPillPlusMap } from '../../items/breakthrough/bottleneck';
import { coreDemonPill } from '../../items/breakthrough/coreDemonPill';
import { timelessStarfruit } from '../../items/fruit/lifespanFruit';
import { crimsonDewFlower } from '../../items/material/crimsonDewFlower';
import { gravitysilk } from '../../items/material/gravitySilk';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { healingPillSMap } from '../../items/pills/combatPills/healingPill';
import { recuperationPillMap } from '../../items/pills/recuperationPill';
import { rogueTradeHubName } from '../../locations/locationNames';
import { riZhuKeyIVCorrupt } from '../../mysticalRegion/keys/corruptKey';
import { fiveColourKey } from '../../mysticalRegion/keys/fiveColourKey';

const characterName = 'freeCultivatorRogueMale';

export const freeCultivatorRogueMale: Character = {
  ...freeCultivatorRogueMale3,
  gender: 'male',
  name: characterName,
  displayName: 'Free Cultivator',
  allegiance: undefined,
  bio: 'A male cultivator roaming the land. His own efforts have taken him far, but he resides in the North Expanse now, so who can say if life is better now.',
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
              pose: 'worried',
              text: `"Y-you'll really trade with me?"`,
            },
          ],
          requestItems: [
            {
              item: { name: coreDemonPill.name },
              amount: 4,
            },
            {
              item: { name: recuperationPillMap.coreFormation.name },
              amount: 24,
            },
            {
              item: { name: healingPillSMap.coreFormation.name },
              amount: 16,
            },
            {
              item: { name: recuperationPillMap.coreFormation.name },
              amount: 40,
            },
            {
              item: { name: healingPillSMap.coreFormation.name },
              amount: 13,
            },
            {
              item: { name: timelessStarfruit.name },
              amount: 1,
            },
            {
              item: { name: timelessStarfruit.name },
              amount: 2,
            },
            {
              item: { name: timelessStarfruit.name },
              amount: 3,
            },
          ],
          availableItems: [
            {
              item: { name: spiritCoreMap.coreFormation.name },
              amount: 3,
            },
            {
              item: { name: crimsonDewFlower.name },
              amount: 7,
            },
            {
              item: { name: gravitysilk.name },
              amount: 11,
            },
            {
              item: { name: fiveColourKey.name },
              amount: 1,
            },
            {
              item: { name: riZhuKeyIVCorrupt.name },
              amount: 1,
            },
            {
              item: { name: bottleneckBreakthroughPillPlusMap.coreFormation.name },
              amount: 1,
            },
          ],
          acceptSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"Oh thank you! Thank you so much! My village was in danger, and this can save them."`,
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
              text: `"I see... If you can't help, so be it."`,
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
                min: 1,
                max: 8,
              },
            },
            {
              location: rogueTradeHubName,
              duration: {
                min: 1,
                max: 3,
              },
            },
          ],
        },
      ],
    },
  ],

};
