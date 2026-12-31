import yuMaiMineSceneImage from '../../../assets/locations/isometric/yuMaiMine.jpg';
import { GameLocation } from '../../../types';
import imageAsset from '../../../assets/locations/bg/YuMaiMine.png';
import iconAsset from '../../../assets/locations/icon/YuMaiMine.png';
import { jadeSerpentSectName, yuMaiMineName } from '../locationNames';
import { flag } from '../../../util/flag';
import { buriedAltarLocation } from './buriedAltar';
import { bloomAltarUnlocked } from '../../../util/bloomAltar';

export const yuMaiMine: GameLocation = {
  locationArt: yuMaiMineSceneImage,
  name: yuMaiMineName,
  battleArena: 'jadeMine',
  description:
    "The safest entrance to the Yu Mai Mine. The descent into the shaft is tightly controlled by the Jade Serpent Sect, who are ever-vigilant to the potential rise of the bloom. From within, a constant stream of priceless treasures are extracted, fueling the sect's influence and power. However, few manage to mine within its confines for long, as the bloom takes root in all, given time.",
  image: imageAsset,
  icon: iconAsset,
  screenEffect: 'jadeForest',
  music: 'YuMaiMine',
  ambience: 'MineShaft',
  position: { x: 6858, y: -3774 },
  size: 'small',
  unlocks: [{ location: buriedAltarLocation, distance: 1, condition: bloomAltarUnlocked }],
  buildings: [
    {
      kind: 'mine',
      condition: `${flag(jadeSerpentSectName)} >= friendly`,
      mineId: 'yuMai',

      position: { x: 0.6087584187773305, y: 0.4939629513531265 },
    },
  ],
};
