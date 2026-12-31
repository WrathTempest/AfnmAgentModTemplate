import { freeCultivatorRogueMale1 } from '../generic/freeCultivatorRogueMale1';
import { Character } from '../../../types';
import { tinglingPowderJadeElixirMap } from '../../items/elixir/tinglingPowderJade';
import { starEssenceFruit } from '../../items/fruit/lifespanFruit';
import { jadeiteNugget } from '../../items/material/jadeiteNugget';
import { whisperfrost } from '../../items/material/whisperfrost';
import { lifeFoundation } from '../../items/pillarShards/pc/absorbers/craftable/lifeFoundation';
import { tCombine } from '../../items/pillarShards/pc/channelling/craftable/tCombine';
import { recuperationPillMap } from '../../items/pills/recuperationPill';
import { upgradeJadeV } from '../../items/upgradeJade';
import { rogueTradeHubName } from '../../locations/locationNames';

const characterName = 'freeCultivatorRogueMale3';

export const freeCultivatorRogueMale3: Character = {
  ...freeCultivatorRogueMale1,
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
      realm: 'pillarCreation',
      realmProgress: 'Early',
      stats: [],
      encounters: [],
      tradeInteraction: [
        {
          introSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'worried',
              text: `"Do you happen to have large quantities of recuperation pills? I can give you items of much higher value in return."`,
            },
            {
              kind: 'speech',
              character: characterName,
              text: `"If I provide those pills to mercenaries, I can then make an agreement for their help in the upcoming beast wave."`,
            },
          ],
          requestItems: [
            {
              item: recuperationPillMap.pillarCreation,
              amount: 31,
            },
            {
              item: recuperationPillMap.pillarCreation,
              amount: 22,
            },
            {
              item: recuperationPillMap.pillarCreation,
              amount: 27,
            },
            {
              item: recuperationPillMap.pillarCreation,
              amount: 19,
            },
            {
              item: recuperationPillMap.pillarCreation,
              amount: 46,
            },
            {
              item: recuperationPillMap.pillarCreation,
              amount: 37,
            },
            {
              item: recuperationPillMap.pillarCreation,
              amount: 25,
            },
            {
              item: recuperationPillMap.pillarCreation,
              amount: 39,
            },
          ],
          availableItems: [
            {
              item: upgradeJadeV,
              amount: 2,
            },
            {
              item: starEssenceFruit,
              amount: 1,
            },
            {
              item: tinglingPowderJadeElixirMap.pillarCreation,
              amount: 3,
            },
            {
              item: lifeFoundation,
              amount: 1,
            },
            {
              item: tCombine,
              amount: 2,
            },
            {
              item: whisperfrost,
              amount: 2,
            },
            {
              item: jadeiteNugget,
              amount: 3,
            },
          ],
          acceptSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"This is amazing! Thank you {forename}. With this, safety is guaranteed for at least another year."`,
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
              text: `"Seems I'll have to wait here longer. Hopefully I find someone who can help soon..."`,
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
                min: 2,
                max: 9,
              },
            },
            {
              location: rogueTradeHubName,
              duration: {
                min: 3,
                max: 3,
              },
            },
          ],
        },
      ],
    },
  ],

};
