import { CompanionCharacterDefinition } from '../../../../types';
import {
  jiaoRestStopName,
  mausoleumGateName,
  tombOfLuBuLinName,
} from '../../../locations/locationNames';
import { beishiJi5LateMonth, beishiJi5Mid } from '../beishiJiFlags';
import { talkInteractions } from '../interactions/talkInteraction';
import { sparInteraction } from '../interactions/sparInteraction';
import { beishiJiAssistInteractionV } from '../interactions/assistInteraction';
import { starflash } from '../../../items/mount/starflash';
import { gifts5 } from '../interactions/gifts5';
import { createMidAidBreakthroughInteraction } from '../util/createMidAidBreakthroughInteraction';
import { beishiJi5Stats } from './beishiJi5Stats';

export const beishiJi5MidDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: beishiJi5Mid,
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  stats: [beishiJi5Stats],
  talkInteraction: talkInteractions,
  sparInteraction: [sparInteraction],
  giftInteraction: gifts5,
  customInteractions: [beishiJiAssistInteractionV],
  aidBreakthroughInteraction: [
    createMidAidBreakthroughInteraction('pillarCreation', beishiJi5LateMonth),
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
