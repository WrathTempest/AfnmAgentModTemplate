import { returningThunderMethodManual } from '../../manuals/worldManuals/returningThunderMethod';
import jiaoRestStopSceneImage from '../../../assets/locations/isometric/jiaoRestStop.jpg';
import { GameLocation } from '../../../types/location';
import { jiaoRestStopName } from '../locationNames';
import { shanluFoothills } from './shanluFoothills';
import { fallenSoulflameRetrieved, tidalCauldronDiscovered } from '../../flags/eventFlags';

import icon from '../../../assets/locations/icon/jiaoRestStop.png';
import bg from '../../../assets/locations/bg/jiaoRestStop.png';
import { hardClaw } from '../../items/material/claw';
import { thickFur } from '../../items/material/fur';
import { thickHide } from '../../items/material/hide';
import { hardBone } from '../../items/material/bone';
import { recuperationPillMap } from '../../items/pills/recuperationPill';
import { healingPillMap } from '../../items/pills/combatPills/healingPill';
import { regenPillMap } from '../../items/pills/combatPills/regenPill';
import { poolPillMap } from '../../items/pills/craftingPills/poolPill';
import { controlPillMap } from '../../items/pills/craftingPills/controlPill';
import { shardsIII } from '../../items/technique/shard';
import { clothingBlankMap } from '../../items/material/clothingBlank';
import { talismanBlankMap } from '../../items/material/talismanBlank';
import { fruitsIII } from '../../items/fruit/fruits';
import { distillationVialIII } from '../../items/material/distillationVial';
import { jiaoRestStopRequests } from '../../quests/qiCondensationLocations/jiaoRestStopRequests';
import { Rarity } from '../../../types/rarity';
import { reststopEnterComplete } from '../../quests/questFlags';
import { nobleRivalMerchantHarassment } from '../../encounters/nobleRivals';
import { inscribedSlipRecipeIII } from '../../items/recipes/formationPart/inscribedSlipRecipe';
import { riskyGambitReagentIIIRecipe } from '../../items/recipes/reagents/riskyGambitReagentRecipe';
import { focusedCritReagentIIIRecipe } from '../../items/recipes/reagents/focusedCritReagentRecipe';

export const jiaoRestStop: GameLocation = {
  locationArt: jiaoRestStopSceneImage,
  name: jiaoRestStopName,
  battleArena: 'roadsideDust',
  description:
    'A rest stop at the roughly half-way point along the long road between Shen Henda City and the Nine Mountain Sect. Due to the constant stream of traders, it contains a thriving market and acts as a viable source of income for wandering cultivators.',
  image: bg,
  icon: icon,
  screenEffect: 'dust',
  music: 'Reststop',
  ambience: 'Market',
  size: 'small',
  reputationName: jiaoRestStopName,
  position: { x: 164, y: -1085 },
  events: [nobleRivalMerchantHarassment],
  unlocks: [
    {
      location: shanluFoothills,
      condition: reststopEnterComplete,
      distance: 3,

      waypoints: [
        { x: 125, y: -1010 },
        { x: 13, y: -957 },
        { x: -149, y: -959 },
        { x: -170, y: -1058 },
        { x: -115, y: -1171 },
      ],
    },
  ],
  buildings: [
    {
      kind: 'healer',
    
      position: { x: 0.8131156764299151, y: 0.4552723418864657 },
},
    {
      kind: 'crafting',
    
      position: { x: 0.5677738049260593, y: 0.31770573044944983 },
},
    {
      kind: 'requestBoard',
      requests: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [],
        qiCondensation: [
          ...jiaoRestStopRequests.map((e) => ({
            quest: e.name,
            condition: '1',
            rarity: 'mundane' as Rarity,
          })),
        ],
        coreFormation: [],
        pillarCreation: [],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
    
      position: { x: 0.6971812077192372, y: 0.6057358231457016 },
},
    {
      kind: 'market',
      itemPool: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [],
        qiCondensation: [
          { name: hardClaw.name, stacks: 5 },
          { name: thickFur.name, stacks: 5 },
          { name: thickHide.name, stacks: 5 },
          { name: hardBone.name, stacks: 5 },
          { name: recuperationPillMap.qiCondensation.name, stacks: 2 },
          { name: healingPillMap.qiCondensation.name, stacks: 5 },
          { name: regenPillMap.qiCondensation.name, stacks: 5 },
          ...fruitsIII.map((e) => ({ name: e.name, stacks: 3 })),
          { name: poolPillMap.qiCondensation.name, stacks: 2 },
          { name: controlPillMap.qiCondensation.name, stacks: 2 },
          ...shardsIII.map((e) => ({ name: e.name, stacks: 5 })),
          { name: distillationVialIII.name, stacks: 10 },
          { ...riskyGambitReagentIIIRecipe, stacks: 1 },
          { ...focusedCritReagentIIIRecipe, stacks: 1 },
        ],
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
          {
            name: clothingBlankMap.qiCondensation.name,
            stacks: 1,
            reputation: 'friendly',
            valueModifier: 3,
          },
          {
            name: talismanBlankMap.qiCondensation.name,
            stacks: 1,
            reputation: 'friendly',
            valueModifier: 3,
          },
        ],
        meridianOpening: [],
        qiCondensation: [
          { name: returningThunderMethodManual.name, stacks: 1, reputation: 'friendly' },
          {
            name: inscribedSlipRecipeIII.name,
            stacks: 1,
            reputation: 'friendly',
          },
        ],
        coreFormation: [],
        pillarCreation: [],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      costMultiplier: 1.7,
      refreshMonths: 3,
    
      position: { x: 0.4637994194376269, y: 0.5570143149284252 },
},
    {
      kind: 'rumours',
      traderName: 'Whisper Trader',
      rumours: [
        {
          key: 'jiaoRestStop_tidalCauldron',
          title: 'The Cauldron in the Foothills',
          cost: 1000,
          costRealm: 'qiCondensation',
          hint: `Old Ma the salt carter swears blind he saw it once. Big bronze thing, half buried up in the Shanlu hills, qi sloshing in and out of it like the tide. Says he tried twice more and could never find the spot again. I think he was three cups in, mind you. But three different carters have told me the same story now.`,
          foundCondition: tidalCauldronDiscovered,
        },
        {
          key: 'jiaoRestStop_fallenSoulflame',
          title: 'Soulflame Beneath the Bones',
          cost: 2000,
          costRealm: 'qiCondensation',
          hint: `You hear about that disciple who came through last month? Said he saw a flame burning down inside the Bone Pile. Pale, no smoke. Went back twice and saw nothing. Drove him a bit mad, I think. Anyway, he's gone now. Make of that what you will.`,
          foundCondition: fallenSoulflameRetrieved,
        },
      ],
    
      position: { x: 0.12876041212453426, y: 0.7633642320839491 },
},
  ],
};
