import { CompanionCharacterDefinition } from '../../../../types';
import { brilliantPalanquinPlus } from '../../../items/mount/brilliantPalanquin';
import {
  jiaoRestStopName,
  mausoleumGateName,
  tombOfLuBuLinName,
} from '../../../locations/locationNames';
import { beishiJi4Late, beishiJi5EarlyMonth } from '../beishiJiFlags';
import { gifts4 } from '../interactions/gifts4';
import { talkInteractions } from '../interactions/talkInteraction';
import { sparInteraction } from '../interactions/sparInteraction';
import { beishiJiAssistInteraction } from '../interactions/assistInteraction';
import { createAidBreakthroughInteraction } from '../util/createAidBreakthroughInteraction';
import { coreDemonPill } from '../../../items/breakthrough/coreDemonPill';
import { beishiJi4Stats } from './beishiJi4Stats';

export const beishiJi4LateDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: beishiJi4Late,
  realm: 'coreFormation',
  realmProgress: 'Late',
  stats: [beishiJi4Stats],
  talkInteraction: talkInteractions,
  sparInteraction: [sparInteraction],
  giftInteraction: gifts4,
  customInteractions: [beishiJiAssistInteraction],
  aidBreakthroughInteraction: [
    createAidBreakthroughInteraction(
      beishiJi5EarlyMonth,
      `"Hey, {forename}. You want me to breakthrough? I'm embarassed to say, its just too hard to get the ${coreDemonPill.name}s I've been needing. Have you got any?"`,
      [
        {
          item: {
            name: coreDemonPill.name,
          },
          amount: 3,
        },
      ],
    ),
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
