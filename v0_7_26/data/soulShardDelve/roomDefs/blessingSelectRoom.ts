import { DelveRoomConfig } from '../../../types/soulShardDelve';
import { tr } from '../../../util/translation';

export function blessingSelectRoom(): DelveRoomConfig {
  return {
    id: 'blessingSelect',
    displayName: tr('Attunement', {}, 'soulShardDelveRoom'),
    description: 'Choose one blessing from three.',
    steps: [{ kind: 'blessing', count: 3 }],
  };
}
