import { CompanionCharacterDefinition } from '../../../types/character';
import { Realm, RealmProgress } from '../../../types/realm';
import { MountItem } from '../../../types/item';
import { transportSwordMap } from '../../items/mount/transportSword';
import {
  jiaoRestStopName,
  mausoleumGateName,
  nineMountainSectName,
  secondMountainName,
  shenHendaCityName,
  shenTianCourtName,
  xiDianOutpostName,
} from '../../locations/locationNames';
import {
  feiNaLiCFEarly,
  feiNaLiCFLate,
  feiNaLiCFMid,
  feiNaLiPCEarly,
  feiNaLiPCLate,
  feiNaLiPCMid,
} from './feiNaLiFlags';
import { feiNaLiTalkInteractions } from './interactions/talkInteraction';
import { feiNaLiCfGifts, feiNaLiPcGifts } from './interactions/gifts';
import { feiNaLiCraftingInteraction } from './interactions/craftingInteraction';
import { createRaisePotentialInteraction } from './interactions/raisePotentialInteraction';
import { studyClothingInteraction } from './interactions/studyInteraction';

type WanderRoute = { location: string; duration: { min: number; max: number } }[];

// While she is young she keeps to the nearer settlements of the sect region.
const cfRoute: WanderRoute = [
  { location: nineMountainSectName, duration: { min: 1, max: 2 } },
  { location: secondMountainName, duration: { min: 1, max: 2 } },
  { location: nineMountainSectName, duration: { min: 1, max: 2 } },
  { location: jiaoRestStopName, duration: { min: 1, max: 2 } },
  { location: mausoleumGateName, duration: { min: 1, max: 2 } },
  { location: shenHendaCityName, duration: { min: 1, max: 3 } },
  { location: jiaoRestStopName, duration: { min: 1, max: 2 } },
  { location: nineMountainSectName, duration: { min: 1, max: 2 } },
  { location: secondMountainName, duration: { min: 1, max: 2 } },
  { location: xiDianOutpostName, duration: { min: 1, max: 2 } },
];

// As she grows surer of herself her circuit widens into the cities.
const pcRoute: WanderRoute = [
  { location: nineMountainSectName, duration: { min: 1, max: 2 } },
  { location: secondMountainName, duration: { min: 1, max: 2 } },
  { location: nineMountainSectName, duration: { min: 1, max: 2 } },
  { location: jiaoRestStopName, duration: { min: 1, max: 2 } },
  { location: mausoleumGateName, duration: { min: 1, max: 2 } },
  { location: shenHendaCityName, duration: { min: 1, max: 3 } },
  { location: shenTianCourtName, duration: { min: 1, max: 2 } },
  { location: jiaoRestStopName, duration: { min: 1, max: 2 } },
  { location: nineMountainSectName, duration: { min: 1, max: 2 } },
  { location: secondMountainName, duration: { min: 1, max: 2 } },
  { location: xiDianOutpostName, duration: { min: 1, max: 2 } },
];

// She does not fight, so every definition carries no combat stats. The defs differ only
// by her own realm, wander circuit and mount as she advances. Her craft power is not tied
// to the def; it grows with the gear she studies (see feiNaLiCraftingInteraction).
const makeDef = (
  realm: Realm,
  realmProgress: RealmProgress,
  condition: string,
  route: WanderRoute,
  mount: MountItem,
): CompanionCharacterDefinition => ({
  kind: 'companion',
  condition,
  realm,
  realmProgress,
  stats: [],
  talkInteraction: feiNaLiTalkInteractions,
  giftInteraction: realm === 'coreFormation' ? feiNaLiCfGifts : feiNaLiPcGifts,
  craftingInteraction: [feiNaLiCraftingInteraction],
  customInteractions: [createRaisePotentialInteraction(realm), studyClothingInteraction],
  encounters: [],
  locations: [{ kind: 'wander', condition: '1', route }],
  mount,
});

export const feiNaLiDefinitions: CompanionCharacterDefinition[] = [
  makeDef('coreFormation', 'Early', feiNaLiCFEarly, cfRoute, transportSwordMap.coreFormation),
  makeDef('coreFormation', 'Middle', feiNaLiCFMid, cfRoute, transportSwordMap.coreFormation),
  makeDef('coreFormation', 'Late', feiNaLiCFLate, cfRoute, transportSwordMap.coreFormation),
  makeDef('pillarCreation', 'Early', feiNaLiPCEarly, pcRoute, transportSwordMap.pillarCreation),
  makeDef('pillarCreation', 'Middle', feiNaLiPCMid, pcRoute, transportSwordMap.pillarCreation),
  makeDef('pillarCreation', 'Late', feiNaLiPCLate, pcRoute, transportSwordMap.pillarCreation),
];
