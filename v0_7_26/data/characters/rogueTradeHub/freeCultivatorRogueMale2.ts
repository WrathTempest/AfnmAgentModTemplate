import * as shared from '../generic/freeCultivatorRogueMale2';
import { Character } from '../../../types';
import { armourBlankMap } from '../../items/material/armourBlank';
import { artefactBlankMap } from '../../items/material/artefactBlank';
import { marbledBone } from '../../items/material/bone';
import { marbledClaw } from '../../items/material/claw';
import { clothingBlankMap } from '../../items/material/clothingBlank';
import { marbledFur } from '../../items/material/fur';
import { gravitysilk } from '../../items/material/gravitySilk';
import { marbledHide } from '../../items/material/hide';
import { jadeiteNugget } from '../../items/material/jadeiteNugget';
import { orichalcumIngot } from '../../items/material/orichalcumIngot';
import {
  crushingEssenceCrystal,
  pressureEssenceCrystal,
} from '../../items/material/pressureEssenceCrystal';
import { marbledScale } from '../../items/material/scale';
import { spiritFlameGrass } from '../../items/material/spiritFlameGrass';
import { infusedSpiritGrass } from '../../items/material/spiritGrass';
import { talismanBlankMap } from '../../items/material/talismanBlank';
import { rogueTradeHubName } from '../../locations/locationNames';

const characterName = 'freeCultivatorRogueMale2';

export const freeCultivatorRogueMale2: Character = {
  ...shared.freeCultivatorRogueMale2,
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
              text: `"Oh, yes please! I'm worried that the scale of what I need is impossible though..."`,
            },
            {
              kind: 'speech',
              character: characterName,
              text: `"You see, I come from a village of artisans, and an incredibly important shipment of materials was lost due to a beast attack. Without it, we have no income, and cannot hire mercenaries for the upcoming beast wave..."`,
            },
            {
              kind: 'speech',
              character: characterName,
              pose: 'worried',
              text: `"This place was my last hope. Perhaps you will have what we need to pull through this year."`,
            },
          ],
          requestItems: [
            {
              item: artefactBlankMap.coreFormation,
              amount: 13,
            },
            {
              item: artefactBlankMap.pillarCreation,
              amount: 5,
            },
            {
              item: clothingBlankMap.coreFormation,
              amount: 11,
            },
            {
              item: clothingBlankMap.pillarCreation,
              amount: 6,
            },
            {
              item: armourBlankMap.coreFormation,
              amount: 12,
            },
            {
              item: armourBlankMap.pillarCreation,
              amount: 3,
            },
            {
              item: talismanBlankMap.coreFormation,
              amount: 15,
            },
            {
              item: talismanBlankMap.pillarCreation,
              amount: 4,
            },
            {
              item: gravitysilk,
              amount: 19,
            },
            {
              item: pressureEssenceCrystal,
              amount: 23,
            },
            {
              item: spiritFlameGrass,
              amount: 46,
            },
            {
              item: orichalcumIngot,
              amount: 9,
            },
            {
              item: crushingEssenceCrystal,
              amount: 16,
            },
            {
              item: infusedSpiritGrass,
              amount: 38,
            },
          ],
          availableItems: [
            {
              item: marbledBone,
              amount: 9,
            },
            {
              item: marbledClaw,
              amount: 11,
            },
            {
              item: marbledFur,
              amount: 11,
            },
            {
              item: marbledHide,
              amount: 10,
            },
            {
              item: marbledScale,
              amount: 12,
            },
            {
              item: jadeiteNugget,
              amount: 6,
            },
          ],
          acceptSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'bowing',
              text: `"I cannot thank you enough. Without these materials, I fear this would be the final year my village existed."`,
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
              text: `"I see, I should have expected that. It is asking too much for a passerby to have these quantities of goods."`,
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
                max: 7,
              },
            },
            {
              location: rogueTradeHubName,
              duration: {
                min: 2,
                max: 5,
              },
            },
          ],
        },
      ],
    },
  ],

};
