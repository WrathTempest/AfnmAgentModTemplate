import { NeutralCharacterDefinition } from '../../../../types/character';
import { nineMountainSectName } from '../../../locations/locationNames';

export const shiaoGian1LateNewGame: NeutralCharacterDefinition = {
  kind: 'neutral',
  condition: '1',
  realm: 'bodyForging',
  realmProgress: 'Late',
  stats: [],
  talkInteraction: [],
  shopInteraction: [],
  encounters: [],
  locations: [
    {
      kind: 'static',
      condition: '1',
      location: nineMountainSectName,
    },
  ],
};
