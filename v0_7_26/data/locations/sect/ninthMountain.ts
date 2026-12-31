import { GameLocation } from '../../../types';
import { nineMountainSectName, ninthMountainName } from '../locationNames';
import ninthMountainImageAsset from '../../../assets/locations/bg/ninthMountain.png';
import ninthMountainIconAsset from '../../../assets/locations/icon/ninthMountain.png';

export const ninthMountain: GameLocation = {
  name: ninthMountainName,
  battleArena: 'goldenTerrace',
  description:
    'The ninth mountain of the Nine Mountain Sect. Here is where Ying Meihua, the progenitor of Fist, ascended from this world. Golden formations line its slopes is glittering patterns that repel all. From here the great protective dome is produced, and from here a cultivator can seek communion with the spirit of the Founder to obtain the right to be an Elder of the sect. What lies on its upper slopes is unknown, as none since Ying Meihua have set foot at its heights.',
  image: ninthMountainImageAsset,
  icon: ninthMountainIconAsset,
  screenEffect: 'mist',
  music: 'Sect',
  ambience: 'SectHall',
  position: { x: 273, y: -164 },
  size: 'small',
  unlocks: [],
  buildings: [],
  reputationName: nineMountainSectName,
};
