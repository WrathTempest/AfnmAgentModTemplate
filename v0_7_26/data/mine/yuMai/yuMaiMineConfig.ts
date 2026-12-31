import { MineChamber } from '../../../types/mine';
import { MineConfig } from '../../../types/mineConfig';
import { Realm, RealmProgress, realmProgress } from '../../../types/realm';
import { yuMaiMine } from '../../locations/jadeForest/yuMaiMine';
import { yuMaiPathingMonsters } from '../../monsters/yuMai/yuMaiPathingMonsters';
import { bloomwardFlare } from '../../items/flares/bloomwardFlare';
import jadeEntrance from '../../../assets/screens/mine/jadeEntrance.png';
import { bloomExposure } from './bloomExposure';
import { injectVeins } from '../oreVeins';
import { yuMaiVEarly, yuMaiVMid, yuMaiVLate } from './v';
import { yuMaiVIEarly, yuMaiVIMid, yuMaiVILate } from './vi';
import { hangingQuarry } from '../vaults/hangingQuarry';
import { buriedAltar } from '../vaults/buriedAltar';

export const yuMaiMineId = 'yuMai';

const yuMaiRealms: Realm[] = ['pillarCreation', 'lifeFlourishing', 'worldShaping'];

const depthStrata = yuMaiRealms.flatMap((realm) =>
  realmProgress.map((progress) => ({ realm, progress })),
);

const yuMaiChambers: { [key in Realm]?: { [key in RealmProgress]?: MineChamber[] } } = {
  pillarCreation: {
    Early: yuMaiVEarly,
    Middle: yuMaiVMid,
    Late: yuMaiVLate,
  },
  lifeFlourishing: {
    Early: yuMaiVIEarly,
    Middle: yuMaiVIMid,
    Late: yuMaiVILate,
  },
  worldShaping: {},
  innerGenesis: {},
  soulAscension: {},
};

export const yuMaiMineConfig: MineConfig = {
  id: yuMaiMineId,
  chartTitle: 'Yu Mai Mine Chart',
  locationName: yuMaiMine.name,
  chambers: injectVeins(yuMaiChambers),
  vaults: [hangingQuarry, buriedAltar],
  pathingMonsters: yuMaiPathingMonsters,
  depthStrata,
  sicknessBuff: bloomExposure,
  sicknessFlag: 'bloomSaturation',
  sicknessStacks: (realm) => (realm === 'lifeFlourishing' ? 3 : 2),
  depthFlag: 'yuMaiMineDepth',
  combatIntroText:
    'As you push deeper into the Yu Mai Mine, the jade-laced air thickens with the slow pulse of the Bloom. Crystalline shapes detach themselves from the walls and converge on you.',
  combatVictoryText:
    'The bloom-warped creatures shatter into glittering dust, and the path ahead is open once more.',
  combatDefeatText:
    'The bloom is too strong here, and you are forced to retreat back along the corridor you came down.',
  music: 'YuMaiMine',
  ambience: 'Space',
  flareItem: bloomwardFlare,
  entranceImage: jadeEntrance,
};
