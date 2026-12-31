import { CharacterDefinition } from '../../../../types/character';
import { nineMountainSectName } from '../../../locations/locationNames';
import { interaction1Early } from '../interactions/interaction1Early';
import { piLip1EarlyDef } from './piLip1EarlyDef';

export const piLipNewGameDef: CharacterDefinition = {
  kind: 'companion',
  condition: '1',
  realm: 'bodyForging',
  realmProgress: 'Early',
  stats: piLip1EarlyDef.stats,
  talkInteraction: [interaction1Early],
  shopInteraction: [],
  sparInteraction: [],
  encounters: [],
  locations: [
    {
      kind: 'static',
      location: nineMountainSectName,
      condition: '1',
    },
  ],
};
