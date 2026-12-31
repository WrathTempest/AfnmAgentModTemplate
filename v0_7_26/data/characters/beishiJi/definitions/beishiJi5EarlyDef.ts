import { CompanionCharacterDefinition } from '../../../../types';
import {
  jiaoRestStopName,
  mausoleumGateName,
  tombOfLuBuLinName,
} from '../../../locations/locationNames';
import { beishiJi5Early, beishiJi5MidMonth } from '../beishiJiFlags';
import { talkInteractions } from '../interactions/talkInteraction';
import { sparInteraction } from '../interactions/sparInteraction';
import { beishiJiAssistInteractionV } from '../interactions/assistInteraction';
import { starflash } from '../../../items/mount/starflash';
import { gifts5 } from '../interactions/gifts5';
import { createEarlyAidBreakthroughInteraction } from '../util/createEarlyAidBreakthroughInteraction';
import { interaction5Breakthrough } from '../interactions/interaction5Breakthrough';
import { beishiJi5Stats } from './beishiJi5Stats';

export const beishiJi5EarlyDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: beishiJi5Early,
  realm: 'pillarCreation',
  realmProgress: 'Early',
  stats: [beishiJi5Stats],
  breakthroughInteraction: interaction5Breakthrough,
  talkInteraction: talkInteractions,
  sparInteraction: [sparInteraction],
  giftInteraction: gifts5,
  customInteractions: [beishiJiAssistInteractionV],
  aidBreakthroughInteraction: [
    createEarlyAidBreakthroughInteraction('pillarCreation', beishiJi5MidMonth),
  ],
  encounters: [],
  locations: [
    {
      kind: 'wander',
      condition: '1',
      route: [
        {
          location: tombOfLuBuLinName,
          duration: { min: 1, max: 1 },
        },
        {
          location: mausoleumGateName,
          duration: { min: 1, max: 1 },
        },
        {
          location: jiaoRestStopName,
          duration: { min: 1, max: 1 },
        },
      ],
    },
    {
      kind: 'random',
      condition: 'month == 11',
      locations: [
        {
          location: mausoleumGateName,
          duration: { min: 1, max: 1 },
        },
        {
          location: jiaoRestStopName,
          duration: { min: 1, max: 1 },
        },
      ],
    },
  ],
  mount: starflash,
};
