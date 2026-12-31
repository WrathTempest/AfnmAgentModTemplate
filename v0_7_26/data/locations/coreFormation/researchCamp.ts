import { collectedFormsOfWindAndRainManual } from '../../manuals/worldManuals/collectedFormsOfWindAndRain';
import { heavenlyAccumulationManual } from '../../manuals/worldManuals/heavenlyAccumulation';
import researchCampSceneImage from '../../../assets/locations/isometric/researchCamp.jpg';
import { EventStep } from '../../../types/event';
import { GameLocation } from '../../../types/location';

import icon from '../../../assets/locations/icon/researchCamp.png';
import bg from '../../../assets/locations/bg/researchCamp.png';
import { researchCampName } from '../locationNames';
import { fruitsIV, fruitsV } from '../../items/fruit/fruits';
import { hardBone } from '../../items/material/bone';
import { hardClaw } from '../../items/material/claw';
import { thickFur } from '../../items/material/fur';
import { thickHide } from '../../items/material/hide';
import { hardScale } from '../../items/material/scale';
import { healingPillMap } from '../../items/pills/combatPills/healingPill';
import { regenPillMap } from '../../items/pills/combatPills/regenPill';
import { shardsIV } from '../../items/technique/shard';
import { shenHendaTransportSeal } from '../../items/transportSeals/shenHendaTransportSeal';
import {
  compressedZongshiIngot,
  coreZongshiIngot,
  zongshiIngot,
} from '../../items/material/zongshiIngot';
import { greaterPowerTalismanIVRecipe } from '../../items/recipes/talisman/powerTalismanRecipe';
import { insightActions } from '../../crafting/insightActions';
import {
  dunlongHuntingMission,
  shashePlagueQuest,
} from '../../quests/coreFormationLocations/wastelandMissions';
import {
  healingPillIVDelivery,
  recuperationPillIVDelivery,
} from '../../quests/coreFormationLocations/researchCampMissions';
import {
  azuriteOverseerAlpha,
  bladeBallAlpha,
  dunLongAlpha,
  dunlongHorde,
  madForgeSpiritAlpha,
  shamenAlpha,
  shasheAlpha,
  shasheHorde,
  stoneBeeAlpha,
  xieziAlpha,
} from '../../quests/coreFormationLocations/researchCampRequests';
import { Rarity } from '../../../types/rarity';
import { vaultDiscovered } from '../../quests/questFlags';
import { puppetConstructed } from './puppetFactory';
import {
  azuriteRuinAltarUnlocked,
  beastRuinsAltarUnlocked,
  buzzingRuinsAltarUnlocked,
  qiPoolRuinsAltarUnlocked,
} from '../../flags/eventFlags';
import { itemMap } from '../../items/items';
import { formationFlurry } from '../../techniques/none/formations/CF/formationFlurry';
import { invokeSacrifice } from '../../techniques/none/formations/CF/invokeSacrifice';
import { replicationTalismanRecipe } from '../../items/recipes/talisman/replicationTalismanRecipe';
import { inscriptionRobeIVRecipe } from '../../items/recipes/clothing/inscriptionRobeRecipe';
import { lingwenBrushRecipe } from '../../items/recipes/artefact/lingwenBrushRecipe';
import { inscribedSlipRecipeIV } from '../../items/recipes/formationPart/inscribedSlipRecipe';
import { gamblersReagentIVRecipe } from '../../items/recipes/reagents/gamblersReagentRecipe';
import { empoweredCritReagentIVRecipe } from '../../items/recipes/reagents/empoweredCritReagentRecipe';

export const researchCamp: GameLocation = {
  locationArt: researchCampSceneImage,
  name: researchCampName,
  battleArena: 'excavationCamp',
  description:
    'A vibrant oasis of life thrives amidst the desolate expanse of the Northern Wastes, centered around a pool of softly luminescent water. Exotic trees bearing vivid blossoms sway gently in the harsh desert winds, sheltering a bustling encampment of tents and improvised structures.',
  image: bg,
  icon: icon,
  screenEffect: 'sun',
  music: 'Reststop',
  ambience: 'Campfire',
  size: 'small',
  position: { x: -78, y: -138 },
  unlocks: [],
  missions: [
    {
      realm: 'coreFormation',
      rarity: 'mundane',
      quest: dunlongHuntingMission.name,
      condition: '1',
    },
    {
      realm: 'coreFormation',
      rarity: 'mundane',
      quest: shashePlagueQuest.name,
      condition: '1',
    },
    {
      realm: 'coreFormation',
      rarity: 'mundane',
      quest: healingPillIVDelivery.name,
      condition: '1',
    },
    {
      realm: 'coreFormation',
      rarity: 'mundane',
      quest: recuperationPillIVDelivery.name,
      condition: '1',
    },
  ],
  buildings: [
    {
      kind: 'healer',
    
      position: { x: 0.1520399167777542, y: 0.7246736226172883 },
},
    {
      kind: 'crafting',
    
      position: { x: 0.6190419973338981, y: 0.5226226620691714 },
},
    {
      kind: 'requestBoard',
      requests: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [],
        qiCondensation: [],
        coreFormation: [
          {
            quest: madForgeSpiritAlpha.name,
            condition: vaultDiscovered,
            rarity: 'mundane' as Rarity,
          },
          {
            quest: azuriteOverseerAlpha.name,
            condition: puppetConstructed,
            rarity: 'mundane' as Rarity,
          },
          {
            quest: bladeBallAlpha.name,
            condition: azuriteRuinAltarUnlocked,
            rarity: 'mundane' as Rarity,
          },
          {
            quest: stoneBeeAlpha.name,
            condition: buzzingRuinsAltarUnlocked,
            rarity: 'mundane' as Rarity,
          },
          {
            quest: dunLongAlpha.name,
            condition: qiPoolRuinsAltarUnlocked,
            rarity: 'mundane' as Rarity,
          },
          {
            quest: shasheAlpha.name,
            condition: qiPoolRuinsAltarUnlocked,
            rarity: 'mundane' as Rarity,
          },
          {
            quest: xieziAlpha.name,
            condition: beastRuinsAltarUnlocked,
            rarity: 'mundane' as Rarity,
          },
          {
            quest: shamenAlpha.name,
            condition: beastRuinsAltarUnlocked,
            rarity: 'mundane' as Rarity,
          },
          {
            quest: dunlongHorde.name,
            condition: '1',
            rarity: 'empowered' as Rarity,
          },
          {
            quest: shasheHorde.name,
            condition: '1',
            rarity: 'empowered' as Rarity,
          },
        ],
        pillarCreation: [],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
    
      position: { x: 0.5645844494001272, y: 0.7676631886913556 },
},
    {
      kind: 'market',
      itemPool: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [],
        qiCondensation: [],
        coreFormation: [
          { name: hardClaw.name, stacks: 10 },
          { name: thickFur.name, stacks: 10 },
          { name: thickHide.name, stacks: 10 },
          { name: hardBone.name, stacks: 10 },
          { name: hardScale.name, stacks: 10 },
          { name: healingPillMap.coreFormation.name, stacks: 5 },
          { name: regenPillMap.coreFormation.name, stacks: 5 },
          { name: zongshiIngot.name, stacks: 5 },
          ...fruitsIV.map((e) => ({ name: e.name, stacks: 3 })),
          ...shardsIV.map((e) => ({ name: e.name, stacks: 5 })),
          { name: shenHendaTransportSeal.name, stacks: 1, valueModifier: 6 },
          { name: greaterPowerTalismanIVRecipe.name, stacks: 1 },
          ...insightActions
            .filter((e) => e.realm === 'coreFormation')
            .map((e) => ({ name: e.name, stacks: 1, valueModifier: 2 })),
          { ...itemMap[formationFlurry.name], stacks: 1 },
          { ...gamblersReagentIVRecipe, stacks: 1 },
          { ...empoweredCritReagentIVRecipe, stacks: 1 },
        ],
        pillarCreation: [
          { name: healingPillMap.pillarCreation.name, stacks: 5 },
          { name: regenPillMap.pillarCreation.name, stacks: 5 },
          { name: compressedZongshiIngot.name, stacks: 5 },
          ...fruitsV.map((e) => ({ name: e.name, stacks: 3 })),
          ...insightActions
            .filter((e) => e.realm === 'pillarCreation')
            .map((e) => ({ name: e.name, stacks: 1, valueModifier: 2 })),
        ],
        lifeFlourishing: [
          { name: healingPillMap.lifeFlourishing.name, stacks: 5 },
          { name: regenPillMap.lifeFlourishing.name, stacks: 5 },
          { name: coreZongshiIngot.name, stacks: 3 },
          ...insightActions
            .filter((e) => e.realm === 'lifeFlourishing')
            .map((e) => ({ name: e.name, stacks: 1, valueModifier: 2 })),
        ],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      reputationPool: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [],
        qiCondensation: [],
        coreFormation: [
          { name: collectedFormsOfWindAndRainManual.name, stacks: 1, reputation: 'friendly' },
          { name: heavenlyAccumulationManual.name, stacks: 1, reputation: 'respected' },
          {
            ...itemMap[invokeSacrifice.name],
            stacks: 1,
            reputation: 'respected',
            valueModifier: 8,
          },
          {
            name: replicationTalismanRecipe.name,
            stacks: 1,
            reputation: 'respected',
            valueModifier: 2.5,
          },
          {
            name: inscriptionRobeIVRecipe.name,
            stacks: 1,
            reputation: 'friendly',
            valueModifier: 2.5,
          },
          { name: lingwenBrushRecipe.name, stacks: 1, reputation: 'revered', valueModifier: 1 },
          { name: inscribedSlipRecipeIV.name, stacks: 1, reputation: 'friendly', valueModifier: 1 },
        ],
        pillarCreation: [],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      costMultiplier: 2,
      refreshMonths: 1,
    
      position: { x: 0.876902786948559, y: 0.6315295627901422 },
},
  ],
  reputationName: researchCampName,
};

export const researchCampUnlockEvent: EventStep[] = [
  {
    kind: 'text',
    text: 'From out between the barren rocks appears a small oasis. A shimmering pool of faintly-glowing water sits surrounded by trees laden with brightly-coloured blossoms, faintly swaying in the constant winds of the waste. Between the trees stand a series of tents and makeshift buildings, and the sound of laughter and conversation fills the air.',
  },
  {
    kind: 'unlockLocation',
    location: researchCamp.name,
  },
];
