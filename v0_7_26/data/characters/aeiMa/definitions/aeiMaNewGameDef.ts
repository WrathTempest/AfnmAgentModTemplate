import { CompanionCharacterDefinition } from '../../../../types/character';
import { nineMountainSectName } from '../../../locations/locationNames';
import { interaction1Early } from '../interactions/interaction1Early';
import { aeiMa1EarlyDef } from './aeiMa1EarlyDef';

export const aeiMaNewGameDef: CompanionCharacterDefinition = {
  kind: 'companion',
  condition: '1',
  realm: 'bodyForging',
  realmProgress: 'Early',
  stats: aeiMa1EarlyDef.stats,
  talkInteraction: [interaction1Early],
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
