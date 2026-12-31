import { nineMountainSectName } from '../../../locations/locationNames';
import { EventStep } from '../../../../types/event';
import { Realm, RealmProgress } from '../../../../types/realm';
import { getRealmLoot } from './getRealmLoot';
import { shiaoGianName } from '../shiaoGianFlags';
import { tr } from '../../../../util/translation';

export const createBeatenBranch = (
  realm: Realm,
  realmProgress: RealmProgress,
  overrideLine?: string,
): EventStep[] => [
  {
    kind: 'markBeatCharacter',
    character: shiaoGianName,
  },
  {
    kind: 'text',
    text: `Your last blow strikes his spatial ring, a crack shattering its pristine surface and a spray of items shooting out to clatter to the ground. ${shiaoGianName} falls back with a yell, clutching his damaged ring to his chest.`,
  },
  {
    kind: 'reputation',
    name: nineMountainSectName,
    amount: '1',
  },
  {
    kind: 'speech',
    character: shiaoGianName,
    pose: 'angry',
    text: overrideLine ?? tr('"Y-you\'ll pay for that! My brother will punish you, mark my words!"', undefined, 'text'),
  },
  {
    kind: 'text',
    text: 'And with that, he flees, leaving the scattered items as your reward.',
  },
  ...getRealmLoot(realm, realmProgress),
];
