import { roadWardensMistScreenManual } from '../../manuals/worldManuals/roadWardensMistScreen';
import { caravanGuardsBloodOathManual } from '../../manuals/worldManuals/caravanGuardsBloodOath';
import { ironFilingsGuardManual } from '../../manuals/worldManuals/ironFilingsGuard';
import { dawnNeedlePrimerManual } from '../../manuals/worldManuals/dawnNeedlePrimer';
import { xidianOutpostDestroyedFlag } from '../../quests/fallenStarDevastation/questFlags';
import liangTiaoVillageSceneImage from '../../../assets/locations/isometric/liangTiaoVillage.jpg';
import { GameLocation } from '../../../types/location';
import background from '../../../assets/locations/bg/liangTiaoVillage.png';
import icon from '../../../assets/locations/icon/tworiver.png';
import { smallBone } from '../../items/material/bone';
import { smallClaw } from '../../items/material/claw';
import { thinFur } from '../../items/material/fur';
import { thinHide } from '../../items/material/hide';
import { innerFuryPillRecipeBodyForging } from '../../items/recipes/pill/innerFuryPillRecipe';
import { recuperationPillRecipeBodyForging } from '../../items/recipes/pill/recuperationPillRecipe';
import { regenPillRecipeI } from '../../items/recipes/pill/regenPillRecipe';
import {
  clothingBlankDelivery,
  clothingBlankIIDelivery,
  elderPackageDelivery,
} from '../../quests/bodyForgingLocations/liangTiaoMissions';
import { lingyuMoor, moorUnlocked } from './lingyuMoor';
import { liangTiaoVillageName } from '../locationNames';
import { liangTiaoRequests } from '../../quests/bodyForgingLocations/liangTiaoRequests';
import { Rarity } from '../../../types/rarity';
import { shardsI } from '../../items/technique/shard';
import { fruitsI } from '../../items/fruit/fruits';
import { recuperationPillMap } from '../../items/pills/recuperationPill';
import { healingPillMap } from '../../items/pills/combatPills/healingPill';
import { poolPillMap } from '../../items/pills/craftingPills/poolPill';
import { controlPillMap } from '../../items/pills/craftingPills/controlPill';
import { clothingBlankMap } from '../../items/material/clothingBlank';
import { armourBlankMap } from '../../items/material/armourBlank';
import { talismanBlankMap } from '../../items/material/talismanBlank';
import { liangTiaoHome } from './liangTiaoHome';
import { getRealmQi } from '../../../util/getMaxQi';
import { liangTiaoTransportSeal } from '../../items/transportSeals/liangTiaoTransportSeal';
import { liangTiaoHouseBonusRooms, liangTiaoHouseRepaired } from '../../quests/questFlags';
import { speedRoomMap } from '../../house/speedRoom';
import { charismaRoomMap } from '../../house/charismaRoom';
import { riskyGambitReagentIRecipe } from '../../items/recipes/reagents/riskyGambitReagentRecipe';
import { focusedCritReagentIRecipe } from '../../items/recipes/reagents/focusedCritReagentRecipe';
import { festivalIngredients } from '../../items/tutorialFestivalItems';
import {
  ancestralAltarFound,
  ancestralSarcophagusBound,
  calamityShardDiscovered,
  martyredZealTalismanFound,
  spiritboundGarbDiscovered,
} from '../../flags/eventFlags';

export const liangTiaoVillage: GameLocation = {
  locationArt: liangTiaoVillageSceneImage,
  name: liangTiaoVillageName,
  battleArena: 'villageLane',
  description:
    'One of the many small villages that exist in the vicinity of the Nine Mountain Sect. Liang Tiao Village sits at the crux of two rivers, and from its homes can be seen the cliff sides of the plateau where the qi density transitions from the Body Forging to Meridian Opening realm. Spirit beasts venturing down from the plateau is rare, but when they do many deaths always follows.',
  image: background,
  icon: icon,
  size: 'normal',
  screenEffect: 'rain',
  music: 'Liangtiao',
  ambience: 'RainyRiver',
  position: { x: 2019, y: 406 },
  unlocks: [
    {
      location: lingyuMoor,
      condition: moorUnlocked,
      distance: 3,
    
      waypoints: [{ x: 2266, y: 292 }, { x: 2424, y: 225 }],
},
  ],
  missions: [
    {
      realm: 'bodyForging',
      rarity: 'qitouched',
      quest: clothingBlankDelivery.name,
      condition: '1',
    },
    {
      rarity: 'empowered',
      realm: 'bodyForging',
      quest: elderPackageDelivery.name,
      condition: '1',
    },

    {
      realm: 'meridianOpening',
      rarity: 'qitouched',
      quest: clothingBlankIIDelivery.name,
      condition: '1',
    },
  ],
  buildings: [
    {
      kind: 'healer',
    
      position: { x: 0.293168898800254, y: 0.45813831295806995 },
},
    {
      kind: 'crafting',
    
      position: { x: 0.2666182117183898, y: 0.2689842222321736 },
},
    {
      kind: 'market',
      refreshOnFlagChange: xidianOutpostDestroyedFlag,
      itemPool: {
        mundane: [],
        bodyForging: [
          { name: festivalIngredients.name, stacks: 20 },
          { name: smallClaw.name, stacks: 5 },
          { name: thinFur.name, stacks: 5 },
          { name: thinHide.name, stacks: 5 },
          { name: smallBone.name, stacks: 5 },
          { name: recuperationPillMap.bodyForging.name, stacks: 2 },
          { name: healingPillMap.bodyForging.name, stacks: 5 },
          { name: recuperationPillRecipeBodyForging.name, stacks: 1 },
          { name: innerFuryPillRecipeBodyForging.name, stacks: 1 },
          { name: regenPillRecipeI.name, stacks: 1 },
          ...fruitsI.map((e) => ({ name: e.name, stacks: 3 })),
          { name: poolPillMap.bodyForging.name, stacks: 2 },
          { name: controlPillMap.bodyForging.name, stacks: 2 },
          ...shardsI.map((e) => ({ name: e.name, stacks: 5 })),
          { name: speedRoomMap.bodyForging.name, stacks: 1 },
          { name: charismaRoomMap.bodyForging.name, stacks: 1 },
          { ...riskyGambitReagentIRecipe, stacks: 1 },
          { ...focusedCritReagentIRecipe, stacks: 1 },
        ],
        meridianOpening: [],
        qiCondensation: [],
        coreFormation: [],
        pillarCreation: [],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      reputationPool: {
        mundane: [],
        bodyForging: [
          { name: roadWardensMistScreenManual.name, stacks: 1, reputation: 'friendly' },
          { name: caravanGuardsBloodOathManual.name, stacks: 1, reputation: 'respected' },
          {
            name: ironFilingsGuardManual.name,
            stacks: 1,
            reputation: 'friendly',
            condition: `${xidianOutpostDestroyedFlag} == 1`,
          },
          {
            name: dawnNeedlePrimerManual.name,
            stacks: 1,
            reputation: 'respected',
            condition: `${xidianOutpostDestroyedFlag} == 1`,
          },
          {
            name: clothingBlankMap.bodyForging.name,
            stacks: 1,
            reputation: 'friendly',
            valueModifier: 3,
          },
          {
            name: armourBlankMap.bodyForging.name,
            stacks: 1,
            reputation: 'friendly',
            valueModifier: 3,
          },
          {
            name: talismanBlankMap.bodyForging.name,
            stacks: 1,
            reputation: 'friendly',
            valueModifier: 3,
          },
        ],
        meridianOpening: [],
        qiCondensation: [],
        coreFormation: [],
        pillarCreation: [],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      costMultiplier: 1.7,
      refreshMonths: 3,
    
      position: { x: 0.5422589607186018, y: 0.5656122281432389 },
},
    {
      kind: 'requestBoard',
      requests: {
        mundane: [],
        bodyForging: [
          ...liangTiaoRequests.map((e) => ({
            quest: e.name,
            condition: '1',
            rarity: 'mundane' as Rarity,
          })),
        ],
        meridianOpening: [],
        qiCondensation: [],
        coreFormation: [],
        pillarCreation: [],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
    
      position: { x: 0.5284656957404661, y: 0.3506643977729015 },
},
    {
      kind: 'house',
      houseDef: {
        name: 'Heaven-Touched House',
        description:
          'Your rebuilt childhood home stands on ground marked by the tribulation that changed you, and qi wells up from beneath its floors in quantities far beyond those of the rest of the village.',
        background: liangTiaoHome.image,
        screenEffect: 'dust',
        qiDensity: getRealmQi('meridianOpening', 'Early'),
        fixedRooms: [],
        freeRooms: `3 + ${liangTiaoHouseBonusRooms}`,
        transportSeal: liangTiaoTransportSeal,
      },
      unlockCondition: liangTiaoHouseRepaired,
      condition: liangTiaoHouseRepaired,
    
      position: { x: 0.40718835885233035, y: 0.30368098159509205 },
},
    {
      kind: 'rumours',
      traderName: 'Old Hu the Storyteller',
      rumours: [
        {
          key: 'liangTiao_ancestralSarcophagus',
          title: 'The Sleeping Stone',
          cost: 2000,
          costRealm: 'bodyForging',
          hint: `My nan used to walk up to the Barrows every spring with a bowl of rice. She said there's a stone up there shaped like a man laid out. Said it doesn't like being looked at, but if you sit by it long enough it'll listen. She was always a bit funny about that one. Never told me what she'd asked it for.`,
          foundCondition: ancestralSarcophagusBound,
        },
        {
          key: 'liangTiao_ancestralAltar',
          title: 'A Door Nobody Opens',
          cost: 1000,
          costRealm: 'bodyForging',
          hint: `Used to be a chamber under the Barrows the old families went to. Some kind of altar. Nobody alive remembers the way in anymore, but the door's still there. My uncle reckoned it just opens for whoever it wants to. Personally I think he was making excuses for never finding it.`,
          foundCondition: ancestralAltarFound,
        },
        {
          key: 'liangTiao_spiritboundGarb',
          title: 'The Robe on the Water',
          cost: 1000,
          costRealm: 'bodyForging',
          hint: `A girl cutting reeds out on the Lingyu Moor came back white as bone last spring. Said a robe was floating on the water with nobody inside it, just drifting against the current. She wouldn't go near it. Sensible girl. Still out there as far as I know.`,
          foundCondition: spiritboundGarbDiscovered,
        },
        {
          key: 'observatory_martyredZeal',
          title: 'The Talisman on the Ascent',
          cost: 1500,
          costRealm: 'meridianOpening',
          hint: `There's a talisman wedged into the rock somewhere along the Ascent. Pilgrims see it. None of them touch it. One fellow told me he tried to pry it loose and his fingers went cold halfway through. He left it where it was and came home. He's been quiet ever since.`,
          foundCondition: martyredZealTalismanFound,
        },
        {
          key: 'observatory_calamityShard',
          title: 'The Hum in the Lake',
          cost: 2000,
          costRealm: 'meridianOpening',
          hint: `A season ago one of the fishermen went down into the lake, deep this time. He came back with his left hand gone the colour of ash. Wouldn't say a word about it sober. Drunk, he'd mutter about a shard down in the ribs that sang. He went back down the next month. Haven't seen him since.`,
          foundCondition: calamityShardDiscovered,
        },
      ],
    
      position: { x: 0.7132098122516102, y: 0.5705213977579748 },
},
  ],
  reputationName: liangTiaoVillageName,
};
