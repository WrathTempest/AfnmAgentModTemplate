import { unfadingEmberScriptureManual } from '../../manuals/worldManuals/unfadingEmberScripture';
import tombOfLuBuLinSceneImage from '../../../assets/locations/isometric/tombOfLuBuLin.jpg';
import { GameLocation } from '../../../types/location';
import { shenHendaCityName, tombOfLuBuLinName } from '../locationNames';

import icon from '../../../assets/locations/icon/tombOfLuBuLin.png';
import bg from '../../../assets/locations/bg/tombOfLuBuLin.png';
import { healingPillMap } from '../../items/pills/combatPills/healingPill';
import { regenPillMap } from '../../items/pills/combatPills/regenPill';
import { huoKeyIIIRecipe } from '../../items/recipes/mysticalKey/huoKeyRecipe';
import { jinKeyIIIRecipe } from '../../items/recipes/mysticalKey/jinKeyRecipe';
import { muKeyIIIRecipe } from '../../items/recipes/mysticalKey/muKeyRecipe';
import { shuiKeyIIIRecipe } from '../../items/recipes/mysticalKey/shuiKeyRecipe';
import { tuKeyIIIRecipe } from '../../items/recipes/mysticalKey/tuKeyRecipe';
import { mysticalEcho, mysticalFragment, mysticalWisp } from '../../items/material/mysticalEcho';
import { voidKeyIII } from '../../mysticalRegion/keys/voidKey';
import { echoingWallRecipe } from '../../items/recipes/clothing/echoingWallRecipe';
import { yichanCenserRecipe } from '../../items/recipes/artefact/yichanCenserRecipe';
import { luBinTrialEncounter } from '../../encounters/luBinTrialEncounter';
import { luBinDisagreementEncounter } from '../../encounters/luBinDisagreementEncounter';
import { luBinExtortionEncounter } from '../../encounters/luBinExtortionEncounter';
import { luBinScamEncounter } from '../../encounters/luBinScamEncounter';
import { gangtieKeyIVRecipe } from '../../items/recipes/mysticalKey/gangtieKeyRecipe';
import { chaoxiKeyIVRecipe } from '../../items/recipes/mysticalKey/chaoxiKeyRecipe';
import { riZhuKeyIVRecipe } from '../../items/recipes/mysticalKey/riZhuKeyRecipe';
import { starryOrchid } from '../../items/material/starryOrchid';
import { yichanChakramsRecipe } from '../../items/recipes/artefact/yichanChakramsRecipe';
import { beishiJiReturnEncounter } from '../../encounters/beishiJiReturnEncounter';
import { luBuLinTrialEncounter2 } from '../../encounters/luBinTrialEncounter2';
import { luBuLinAlchemistEncounter } from '../../encounters/luBuLinAlchemistEncounter';
import { itemMap } from '../../items/items';
import { spectralInvocation } from '../../techniques/none/formations/QC/spectralInvocation';
import { mysticalWispRecipe } from '../../items/recipes/material/mysticalWispRecipe';
import { destructionCycleKeyRecipe } from '../../items/recipes/mysticalKey/destructionCycleKeyRecipe';
import { protectionCycleKeyRecipe } from '../../items/recipes/mysticalKey/protectionCycleKeyRecipe';
import { ironskinPillMap } from '../../items/pills/combatPills/ironskinPill';
import { fragmentOfTheRuler, shardOfTheRuler } from '../../items/material/fragmentOfTheRuler';
import { fragmentOfTheCourt, shardOfTheCourt } from '../../items/material/fragmentOfTheCourt';
import { luBuLinTrialEncounter3 } from '../../encounters/luBinTrialEncounter3';
import { edictKeyRecipe } from '../../items/recipes/mysticalKey/edictKeyRecipe';
import { directiveKeyRecipe } from '../../items/recipes/mysticalKey/directiveKeyRecipe';

export const tombOfLuBuLin: GameLocation = {
  locationArt: tombOfLuBuLinSceneImage,
  name: tombOfLuBuLinName,
  battleArena: 'tomb',
  description:
    "The great heavenly emperor Lu Bu Lin ascended millennia ago, but his tomb still stands as glorious as ever. It was only after his ascension that the inheritance he'd left behind was discovered, the entrance to the Mystical Regions. Cultivators flock here in droves to pay their respects, and to delve the Regions to acquire the valuable cultivation resources that are continually created within.",
  image: bg,
  icon: icon,
  screenEffect: 'mist',
  music: 'Tomb',
  ambience: 'Market',
  size: 'small',
  unlocks: [],
  position: { x: -1287, y: -2000 },
  events: [
    luBinTrialEncounter,
    luBuLinTrialEncounter2,
    luBuLinTrialEncounter3,
    luBinDisagreementEncounter,
    luBinExtortionEncounter,
    luBinScamEncounter,
    beishiJiReturnEncounter,
    luBuLinAlchemistEncounter,
  ],
  buildings: [
    {
      kind: 'mysticalRegion',
    
      position: { x: 0.537, y: 0.459 },
},
    {
      kind: 'enchantmentShop',
      costMultiplier: 1.5,
      refreshMonths: 1,
      stockCount: 6,
    
      position: { x: 0.5507911844219917, y: 0.6132058573283776 },
},
    {
      kind: 'market',
      itemPool: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [],
        qiCondensation: [
          {
            name: healingPillMap.qiCondensation.name,
            stacks: 10,
          },
          {
            name: regenPillMap.qiCondensation.name,
            stacks: 10,
          },
          {
            name: huoKeyIIIRecipe.name,
            stacks: 1,
          },
          {
            name: jinKeyIIIRecipe.name,
            stacks: 1,
          },
          {
            name: muKeyIIIRecipe.name,
            stacks: 1,
          },
          {
            name: shuiKeyIIIRecipe.name,
            stacks: 1,
          },
          {
            name: tuKeyIIIRecipe.name,
            stacks: 1,
          },
          {
            name: mysticalEcho.name,
            stacks: 10,
          },
          {
            name: voidKeyIII.name,
            stacks: 5,
          },
        ],
        coreFormation: [
          {
            name: fragmentOfTheRuler.name,
            stacks: 1,
          },
          {
            name: fragmentOfTheCourt.name,
            stacks: 4,
          },
          {
            name: healingPillMap.coreFormation.name,
            stacks: 10,
          },
          {
            name: regenPillMap.coreFormation.name,
            stacks: 10,
          },
          {
            name: gangtieKeyIVRecipe.name,
            stacks: 1,
          },
          {
            name: chaoxiKeyIVRecipe.name,
            stacks: 1,
          },
          {
            name: riZhuKeyIVRecipe.name,
            stacks: 1,
          },
          {
            name: mysticalEcho.name,
            stacks: 50,
          },
          {
            name: starryOrchid.name,
            stacks: 1,
            valueModifier: 10,
          },
        ],
        pillarCreation: [
          {
            name: shardOfTheRuler.name,
            stacks: 1,
          },
          {
            name: shardOfTheCourt.name,
            stacks: 4,
          },
          {
            name: mysticalWispRecipe.name,
            stacks: 1,
          },
          {
            name: destructionCycleKeyRecipe.name,
            stacks: 1,
          },
          {
            name: protectionCycleKeyRecipe.name,
            stacks: 1,
          },
          {
            name: mysticalWisp.name,
            stacks: 5,
            valueModifier: 5,
          },
          {
            name: healingPillMap.pillarCreation.name,
            stacks: 10,
          },
          {
            name: regenPillMap.pillarCreation.name,
            stacks: 10,
          },
          {
            name: ironskinPillMap.pillarCreation.name,
            stacks: 10,
          },
        ],
        lifeFlourishing: [
          {
            name: edictKeyRecipe.name,
            stacks: 1,
          },
          {
            name: directiveKeyRecipe.name,
            stacks: 1,
          },
          {
            name: mysticalFragment.name,
            stacks: 5,
            valueModifier: 5,
          },
        ],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      reputationPool: {
        mundane: [],
        bodyForging: [],
        meridianOpening: [],
        qiCondensation: [
          { name: unfadingEmberScriptureManual.name, stacks: 1, reputation: 'respected' },
          {
            name: echoingWallRecipe.name,
            stacks: 1,
            reputation: 'friendly',
          },
          {
            name: yichanCenserRecipe.name,
            stacks: 1,
            reputation: 'friendly',
          },
          {
            ...itemMap[spectralInvocation.name],
            stacks: 1,
            reputation: 'respected',
            valueModifier: 8,
          },
        ],
        coreFormation: [
          {
            name: yichanChakramsRecipe.name,
            stacks: 1,
            reputation: 'friendly',
          },
        ],
        pillarCreation: [],
        lifeFlourishing: [],
        worldShaping: [],
        innerGenesis: [],
        soulAscension: [],
      },
      costMultiplier: 2,
      refreshMonths: 1,
    
      position: { x: 0.3889313914809323, y: 0.47594435239502636 },
},
  ],
  reputationName: shenHendaCityName,
};
