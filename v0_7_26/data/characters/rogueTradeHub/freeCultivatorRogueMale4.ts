import { freeCultivatorRogueMale2 } from '../generic/freeCultivatorRogueMale2';
import { Character } from '../../../types';
import { upgradeJadeV } from '../../items/upgradeJade';
import { rogueTradeHubName } from '../../locations/locationNames';
import { tinglingPowderJadeElixirMap } from '../../items/elixir/tinglingPowderJade';
import { starEssenceFruit } from '../../items/fruit/lifespanFruit';
import { whisperfrost } from '../../items/material/whisperfrost';
import { lifeFoundation } from '../../items/pillarShards/pc/absorbers/craftable/lifeFoundation';
import { tCombine } from '../../items/pillarShards/pc/channelling/craftable/tCombine';

const characterName = 'freeCultivatorRogueMale4';

export const freeCultivatorRogueMale4: Character = {
  ...freeCultivatorRogueMale2,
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
              text: `"I've heard that in the court above the capital, they host their own form of gambling? Those nobles like to act high and mighty, but they have fun just the same as we, isn't that right?"`,
            },
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"Either way, I mention that because I've heard those jades can sometimes spit out some sort of infusion crystal? Those would be a huge help to my village, and be a tempting offer to any mercenaries we may hire."`,
            },
          ],
          requestItems: [
            {
              item: upgradeJadeV,
              amount: 1,
            },
            {
              item: upgradeJadeV,
              amount: 2,
            },
            {
              item: upgradeJadeV,
              amount: 3,
            },
            {
              item: upgradeJadeV,
              amount: 4,
            },
            {
              item: upgradeJadeV,
              amount: 5,
            },
            {
              item: upgradeJadeV,
              amount: 6,
            },
          ],
          availableItems: [
            {
              item: starEssenceFruit,
              amount: 1,
            },
            {
              item: tinglingPowderJadeElixirMap.pillarCreation,
              amount: 2,
            },
            {
              item: lifeFoundation,
              amount: 1,
            },
            {
              item: tCombine,
              amount: 3,
            },
            {
              item: whisperfrost,
              amount: 2,
            },
          ],
          acceptSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"What a marvelous item... I can feel the power undulating without even doing anything!"`,
            },
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"Thank you young {man/woman}. This will be a huge assistive tool for me."`,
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
              text: `"Ahh, not even a sect disciple can afford that luxury it seems... Even with the lifespan my realm grants me, I suppose I'll never experience it either."`,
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
                max: 2,
              },
            },
            {
              location: rogueTradeHubName,
              duration: {
                min: 2,
                max: 3,
              },
            },
          ],
        },
      ],
    },
  ],

};
