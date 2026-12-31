import { CompanionCharacterDefinition } from '../../../../types';
import { brilliantPalanquinPlus } from '../../../items/mount/brilliantPalanquin';
import {
  jiaoRestStopName,
  mausoleumGateName,
  tombOfLuBuLinName,
} from '../../../locations/locationNames';
import { beishiJi4Early, beishiJi4MidMonth } from '../beishiJiFlags';
import { gifts4 } from '../interactions/gifts4';
import { talkInteractions } from '../interactions/talkInteraction';
import { sparInteraction } from '../interactions/sparInteraction';
import { createEarlyAidBreakthroughInteraction } from '../util/createEarlyAidBreakthroughInteraction';
import { beishiJiAssistInteraction } from '../interactions/assistInteraction';
import { beishiJi4Stats } from './beishiJi4Stats';

export const beishiJi4EarlyDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: beishiJi4Early,
  realm: 'coreFormation',
  realmProgress: 'Early',
  stats: [beishiJi4Stats],
  talkInteraction: talkInteractions,
  sparInteraction: [sparInteraction],
  giftInteraction: gifts4,
  customInteractions: [beishiJiAssistInteraction],
  aidBreakthroughInteraction: [
    createEarlyAidBreakthroughInteraction('coreFormation', beishiJi4MidMonth),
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
  mount: brilliantPalanquinPlus,
};
