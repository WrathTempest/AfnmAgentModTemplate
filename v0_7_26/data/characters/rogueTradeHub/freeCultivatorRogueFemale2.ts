import { freeCultivatorRogueFemale3 } from '../generic/freeCultivatorRogueFemale3';
import { Character } from '../../../types';
import { condensedQiElixirMap } from '../../items/elixir/condensedQiElixir';
import { rogueTradeHubName } from '../../locations/locationNames';
import {
  destructionCycleKeyVCorrupt,
  protectionCycleKeyVCorrupt,
} from '../../mysticalRegion/keys/corruptKey';
import { fireWaterCycleKey } from '../../mysticalRegion/keys/fireWaterCycleKey';
import { fiveColourVKey } from '../../mysticalRegion/keys/fiveColourKey';

const characterName = 'freeCultivatorRogueFemale2';

export const freeCultivatorRogueFemale2: Character = {
  ...freeCultivatorRogueFemale3,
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
              pose: 'afraid',
              text: `"If you've got excess elixirs, we are desperately trying to raise our strength. We can't afford mercenaries, so our only choice is to empower ourselves."`,
            },
            {
              kind: 'speech',
              character: characterName,
              text: `"I used to be a contracted worker for the Lin family, so I have some keys here I can impart in exchange."`,
            },
          ],
          requestItems: [
            {
              item: condensedQiElixirMap.coreFormation,
              amount: 4,
            },
            {
              item: condensedQiElixirMap.coreFormation,
              amount: 7,
            },
            {
              item: condensedQiElixirMap.coreFormation,
              amount: 10,
            },
            {
              item: condensedQiElixirMap.qiCondensation,
              amount: 9,
            },
            {
              item: condensedQiElixirMap.qiCondensation,
              amount: 16,
            },
            {
              item: condensedQiElixirMap.pillarCreation,
              amount: 1,
            },
            {
              item: condensedQiElixirMap.pillarCreation,
              amount: 2,
            },
            {
              item: condensedQiElixirMap.pillarCreation,
              amount: 3,
            },
          ],
          availableItems: [
            {
              item: fireWaterCycleKey,
              amount: 1,
            },
            {
              item: fireWaterCycleKey,
              amount: 1,
            },
            {
              item: fireWaterCycleKey,
              amount: 2,
            },
            {
              item: fireWaterCycleKey,
              amount: 3,
            },
            {
              item: fiveColourVKey,
              amount: 2,
            },
            {
              item: fiveColourVKey,
              amount: 2,
            },
            {
              item: destructionCycleKeyVCorrupt,
              amount: 3,
            },
            {
              item: destructionCycleKeyVCorrupt,
              amount: 2,
            },
            {
              item: protectionCycleKeyVCorrupt,
              amount: 3,
            },
            {
              item: protectionCycleKeyVCorrupt,
              amount: 2,
            },
          ],
          acceptSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'laughing',
              text: `"Thank you so much for this life saving favor, {Sir/Ma'am}. I know I couldn't offer much, so it means just that much more. We may weather another year yet."`,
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
              text: `"I see. It's no issue, thank you for humoring me. I'll beseech someone else."`,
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
                max: 5,
              },
            },
            {
              location: rogueTradeHubName,
              duration: {
                min: 6,
                max: 6,
              },
            },
          ],
        },
      ],
    },
  ],

};
