import spiritMineSceneImage from '../../../assets/locations/isometric/spiritMine.jpg';
import { GameLocation, SectMission, buildingTypeToName } from '../../../types/location';

import icon from '../../../assets/locations/icon/spiritMine.png';
import { bloodIron, coldIron, ironOre } from '../../items/material/iron';
import { netherJade } from '../../items/material/jade';
import { oceanNephrite } from '../../items/material/nephrite';

import bg from '../../../assets/locations/bg/spiritMine.png';
import { Rarity } from '../../../types/rarity';
import { Realm } from '../../../types/realm';
import { flare } from '../../items/flares/flares';
import { resonatingSilver } from '../../items/material/resonatingSilver';
import { thousandYearArmourRecipe } from '../../items/recipes/clothing/thousandYearArmourRecipe';
import { thousandYearBladeRecipe } from '../../items/recipes/artefact/thousandYearBladeRecipe';
import {
  flareDeliveryMissions,
  spiritMineMissionsII,
  spiritMineMissionsIV,
} from '../../quests/sectLocations/spiritMineMissions';
import { nineMountainSectName, spiritOreMineName } from '../locationNames';
import { healingPillMap } from '../../items/pills/combatPills/healingPill';
import { regenPillMap } from '../../items/pills/combatPills/regenPill';
import { deepCopper } from '../../items/material/copper';
import { goldsand } from '../../items/material/gold';
import { shadowMote } from '../../items/material/shadowMote';
import { corrodingShadowConcoctionIVRecipe } from '../../items/recipes/concoction/corrodingShadowConcoctionRecipe';
import { yinyingDelverTalismanIVRecipe } from '../../items/recipes/talisman/yinyingDelverTalismanRecipe';
import { forewomanKuangSpokenTo, ruGongShardFound } from '../../quests/questFlags';
import { orichalcumShard } from '../../items/material/orichalcumShard';
import { yinyingMineId } from '../../mine/yinyingMineConfig';
import { woundChamber } from './woundChamber';

export const spiritMine: GameLocation = {
  locationArt: spiritMineSceneImage,
  name: spiritOreMineName,
  battleArena: 'mine',
  displayName: buildingTypeToName.mine,
  description:
    'A rich vein of qi infused ores owned by the Nine Mountain Sect. Disciples of the Meridian Opening realm and above are permitted to mine within it, and a thriving market for their finds exists outside its entrance.',
  image: bg,
  screenEffect: 'sparkle',
  music: 'Mine',
  ambience: 'MineShaft',
  icon: icon,
  size: 'small',
  unlocks: [
    {
      location: woundChamber,
      condition: ruGongShardFound,
      distance: 200,
    },
  ],
  position: { x: 32, y: 701 },
  buildings: [
    {
      kind: 'market',
      itemPool: {
        mundane: [],
        bodyForging: [
          { ...ironOre, stacks: 30 },
          { ...coldIron, stacks: 15 },
          { ...netherJade, stacks: 15 },
          { ...oceanNephrite, stacks: 5 },
        ],
        meridianOpening: [
          { ...ironOre, stacks: 30 },
          { ...coldIron, stacks: 15 },
          { ...netherJade, stacks: 15 },
          { ...oceanNephrite, stacks: 5 },
          { ...flare, stacks: 100, valueModifier: 2 },
          { name: resonatingSilver.name, stacks: 10, valueModifier: 4 },
          { name: healingPillMap.meridianOpening.name, stacks: 10 },
          { name: regenPillMap.meridianOpening.name, stacks: 10 },
        ],
        qiCondensation: [
          { ...bloodIron, stacks: 10 },
          { ...deepCopper, stacks: 10 },
          { ...goldsand, stacks: 10 },
          { ...flare, stacks: 200, valueModifier: 2 },
          { name: healingPillMap.qiCondensation.name, stacks: 10 },
          { name: regenPillMap.qiCondensation.name, stacks: 10 },
        ],
        coreFormation: [
          { ...shadowMote, stacks: 10 },
          { ...flare, stacks: 400, valueModifier: 2 },
          { name: healingPillMap.coreFormation.name, stacks: 10 },
          { name: regenPillMap.coreFormation.name, stacks: 10 },
        ],
        pillarCreation: [
          { ...flare, stacks: 400, valueModifier: 2 },
          { ...orichalcumShard, stacks: 10 },
          { ...goldsand, stacks: 50 },
          { ...shadowMote, stacks: 50 },
          { name: healingPillMap.pillarCreation.name, stacks: 10 },
          { name: regenPillMap.pillarCreation.name, stacks: 10 },
        ],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      reputationPool: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [
          { name: thousandYearBladeRecipe.name, stacks: 1, reputation: 'friendly' },
          { name: thousandYearArmourRecipe.name, stacks: 1, reputation: 'friendly' },
        ],
        qiCondensation: [],
        coreFormation: [
          { name: corrodingShadowConcoctionIVRecipe.name, stacks: 1, reputation: 'friendly' },
          { name: yinyingDelverTalismanIVRecipe.name, stacks: 1, reputation: 'friendly' },
        ],
        pillarCreation: [],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      costMultiplier: 2,
      refreshMonths: 1,
    
      position: { x: 0.4343797077254663, y: 0.6522015732987029 },
},
    {
      kind: 'mine',
      mineId: yinyingMineId,
      disabled: forewomanKuangSpokenTo + ' == 0',
    
      position: { x: 0.29348922969589, y: 0.46734643918021285 },
},
  ],
  missions: [
    ...flareDeliveryMissions.map<SectMission>(({ realm, quest }) => ({
      realm,
      rarity: 'mundane',
      quest: quest.name,
      condition: '1',
    })),
    ...spiritMineMissionsII.map((e) => ({
      realm: 'meridianOpening' as Realm,
      rarity: 'mundane' as Rarity,
      quest: e.name,
      condition: '1',
    })),
    ...spiritMineMissionsIV.map((e) => ({
      realm: 'coreFormation' as Realm,
      rarity: 'mundane' as Rarity,
      quest: e.name,
      condition: '1',
    })),
  ],
  reputationName: nineMountainSectName,
};
