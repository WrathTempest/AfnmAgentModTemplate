import type { GameLocation } from '../../../types';
import image from '../../../assets/locations/bg/BuriedAltar.png';
import icon from '../../../assets/screens/mine/vaults/hangingQuarryChamber.png';
import { buriedAltarName } from '../locationNames';
import { bloomAltarUnlocked } from '../../../util/bloomAltar';

export const buriedAltarLocation: GameLocation = {
  name: buriedAltarName,
  battleArena: 'jadeMine',
  description:
    'Green light fills the narrow channels beneath a stone treatment bed. Iron clamps stand open along its edges, with jade crusting their bases. Broken slabs and crystal frills lie on the stairs you cleared above.',
  image,
  icon,
  locationArt: image,
  music: 'YuMaiMine',
  ambience: 'Space',
  screenEffect: 'jadeForest',
  position: { x: 7070, y: -3900 },
  size: 'tiny',
  unlocks: [],
  buildings: [
    {
      kind: 'bloomCleansingAltar',
      condition: bloomAltarUnlocked,
      position: { x: 0.46593121911586466, y: 0.35021505376344086 },
    },
    {
      kind: 'bloomAltar',
      condition: bloomAltarUnlocked,
      position: { x: 0.6993409608545663, y: 0.4131950844854071 },
    },
  ],
};
