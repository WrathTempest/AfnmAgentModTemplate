import herbGardenSceneImage from '../../../assets/locations/isometric/herbGarden.jpg';
import herbGardenIcon from '../../../assets/locations/icon/herbgarden.png';
import { GameLocation } from '../../../types/location';
import { flaringYangBud } from '../../items/material/flaringYangBud';
import { lesserShuiBlossom, shuiBlossom } from '../../items/material/shuiBlossom';
import {
  greaterSpiritGrass,
  infusedSpiritGrass,
  lesserSpiritGrass,
  livingSpiritGrass,
} from '../../items/material/spiritGrass';
import { lesserYuheHerb } from '../../items/material/yuheHerb';

import bg from '../../../assets/locations/bg/herbGarden.png';
import { Rarity } from '../../../types/rarity';
import { Realm } from '../../../types/realm';
import { herbFieldMissions } from '../../quests/sectLocations/herbFieldMissions';
import { herbGardenName, nineMountainSectName } from '../locationNames';
import { jiankangFlower } from '../../items/material/jiankang';
import { flashBloom } from '../../items/material/flashBloom';
import {
  distillationVialIII,
  distillationVialIV,
  distillationVialV,
  refinementCrucible,
} from '../../items/material/distillationVial';
import { spiritFlameGrass } from '../../items/material/spiritFlameGrass';
import { celestialBlossom } from '../../items/material/celestialBlossom';
import { crimsonDewFlower } from '../../items/material/crimsonDewFlower';
import { voidLotus } from '../../items/material/voidLotus';
import { etherealHerb } from '../../items/material/etherealHerb';
import { starryOrchid } from '../../items/material/starryOrchid';
import { moonlightPetal } from '../../items/material/moonlightPetal';
import { dreamtideGrass } from '../../items/material/dreamtideGrass';
import { guidanceHerbsDelivered, huaTongSpokenTo } from '../../quests/questFlags';
import { fleshweavingSprout } from '../../items/material/fleshweavingSprout';
import { divineFuryLotus } from '../../items/material/divineFuryLotus';
import { aegisLeaf } from '../../items/material/aegisLeaf';
import { verdantSpringFlax } from '../../items/material/verdantSpringFlax';
import { insightInfusion } from '../../items/breakthrough/bodyForging';

export const herbGarden: GameLocation = {
  locationArt: herbGardenSceneImage,
  name: herbGardenName,
  battleArena: 'herbBeds',
  description:
    'The herb gardens of the Nine Mountain Sect, open to all disciples. From the Meridian Opening realm, any disciple is entitled to a small plot to grow what they wish, and there is a thriving market for those who would prefer to simply buy.',
  image: bg,
  screenEffect: 'sun',
  music: 'Herb',
  ambience: 'HerbField',
  icon: herbGardenIcon,
  size: 'small',
  unlocks: [],
  position: { x: 584, y: -308 },
  buildings: [
    {
      position: { x: 0.2793723937857816, y: 0.35081741744942796 },
      kind: 'market',
      itemPool: {
        mundane: [],
        bodyForging: [
          { name: lesserSpiritGrass.name, stacks: 100 },
          { name: lesserShuiBlossom.name, stacks: 15 },
          { name: lesserYuheHerb.name, stacks: 15 },
          { name: flaringYangBud.name, stacks: 10 },
          {
            name: insightInfusion.name,
            stacks: 5,
            condition: `${guidanceHerbsDelivered} == 1`,
          },
        ],
        meridianOpening: [
          { name: lesserSpiritGrass.name, stacks: 100 },
          { name: shuiBlossom.name, stacks: 15 },
          { name: lesserYuheHerb.name, stacks: 15 },
          { name: flaringYangBud.name, stacks: 25 },
        ],
        qiCondensation: [
          { name: greaterSpiritGrass.name, stacks: 100 },
          { name: jiankangFlower.name, stacks: 15 },
          { name: flashBloom.name, stacks: 15 },
          { name: distillationVialIII.name, stacks: 10 },
        ],
        coreFormation: [
          { name: spiritFlameGrass.name, stacks: 100 },
          { name: celestialBlossom.name, stacks: 15 },
          { name: crimsonDewFlower.name, stacks: 2 },
          { name: voidLotus.name, stacks: 1 },
          { name: etherealHerb.name, stacks: 5 },
          { name: starryOrchid.name, stacks: 1 },
          { name: moonlightPetal.name, stacks: 5 },
          { name: dreamtideGrass.name, stacks: 15 },
          { name: distillationVialIV.name, stacks: 10 },
        ],
        pillarCreation: [
          { name: infusedSpiritGrass.name, stacks: 100 },
          { name: fleshweavingSprout.name, stacks: 15 },
          { name: divineFuryLotus.name, stacks: 2 },
          { name: aegisLeaf.name, stacks: 2 },
          { name: verdantSpringFlax.name, stacks: 6 },
          { name: distillationVialV.name, stacks: 10 },
        ],
        lifeFlourishing: [
          { name: livingSpiritGrass.name, stacks: 100 },
          { name: refinementCrucible.name, stacks: 10 },
        ],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      costMultiplier: 1.5,
      refreshMonths: 1,
    },
    {
      position: {
        x: 0.8013151479832861,
        y: 0.5415130273773311,
      },
      kind: 'crafting',
    },
    {
      position: {
        x: 0.48379764665038255,
        y: 0.5358700348278447,
      },
      kind: 'herbField',
      disabled: huaTongSpokenTo + ' == 0',
    },
  ],
  missions: [
    ...herbFieldMissions.map((e) => ({
      realm: 'meridianOpening' as Realm,
      rarity: 'mundane' as Rarity,
      quest: e.name,
      condition: '1',
    })),
  ],
  reputationName: nineMountainSectName,
};
