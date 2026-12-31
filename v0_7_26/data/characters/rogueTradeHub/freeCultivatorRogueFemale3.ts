import { freeCultivatorRogueFemale2 } from '../generic/freeCultivatorRogueFemale2';
import { Character } from '../../../types';
import { combatCapstoneGem } from '../../items/pillarShards/pc/absorbers/fallenStar/combatCapstoneGem';
import { craftingCapstoneGem } from '../../items/pillarShards/pc/absorbers/fallenStar/craftingCapstoneGem';
import { diandengShard } from '../../items/pillarShards/pc/channelling/fallenStar/diandengShard';
import { dropletRegen } from '../../items/pillarShards/pc/absorbers/fallenStar/dropletRegen';
import { enhanceLeft } from '../../items/pillarShards/pc/channelling/craftable/enhanceLeft';
import { enhancer } from '../../items/pillarShards/pc/channelling/fallenStar/enhancer';
import { enhanceRight } from '../../items/pillarShards/pc/channelling/craftable/enhanceRight';
import { grandGemShard } from '../../items/pillarShards/pc/absorbers/fallenStar/grandCoreGem';
import { highEnhancer } from '../../items/pillarShards/pc/channelling/fallenStar/highEnhancer';
import { lifeFoundation } from '../../items/pillarShards/pc/absorbers/craftable/lifeFoundation';
import { lowEnhancer } from '../../items/pillarShards/pc/channelling/fallenStar/lowEnhancer';
import { projectionShard } from '../../items/pillarShards/pc/absorbers/trader/projectionShard';
import { stablizerSplitter } from '../../items/pillarShards/pc/channelling/fallenStar/stablizerSplitter';
import { tEnhance } from '../../items/pillarShards/pc/channelling/event/tEnhance';
import { blastCauldronVRecipe } from '../../items/recipes/cauldron/blastCauldronRecipe';
import { bloodMastersRegaliaRecipe } from '../../items/recipes/clothing/bloodMastersRegaliaRecipe';
import { blossomMastersRegaliaRecipe } from '../../items/recipes/clothing/blossomMastersRegaliaRecipe';
import { celestialMastersRegaliaRecipe } from '../../items/recipes/clothing/celestialMastersRegaliaRecipe';
import { cloudMastersRegaliaRecipe } from '../../items/recipes/clothing/cloudMastersRegaliaRecipe';
import { crystallineConduitRecipe } from '../../items/recipes/clothing/cystallineConduitRecipe';
import { divinePlumageRaimentRecipe } from '../../items/recipes/clothing/divinePlumageRaimentRecipe';
import { ebbguardVestmentRecipe } from '../../items/recipes/clothing/ebbguardVestmentRecipe';
import { fistMastersRegaliaRecipe } from '../../items/recipes/clothing/fistMastersRegaliaRecipe';
import { glacialMailRecipe } from '../../items/recipes/clothing/glacialMailRecipe';
import { mountainLordPlateRecipe } from '../../items/recipes/clothing/mountainLordPlateRecipe';
import { weaponMastersRegaliaRecipe } from '../../items/recipes/clothing/weaponMastersRegaliaRecipe';
import {
  refinedPillarRemnantDantianPillRecipe,
  refinedPillarRemnantDigestionPillRecipe,
  refinedPillarRemnantEyesPillRecipe,
  refinedPillarRemnantFleshPillRecipe,
  refinedPillarRemnantMeridiansPillRecipe,
  refinedPillarRemnantMusclesPillRecipe,
} from '../../items/recipes/pill/refinedPillarRemnantRecipe';
import { enhanceLeftRecipe } from '../../items/recipes/pillarShards/enhanceLeftRecipe';
import { enhanceRightRecipe } from '../../items/recipes/pillarShards/enhanceRightRecipe';
import { fenliFrontRecipe } from '../../items/recipes/pillarShards/fenliFrontRecipe';
import { fenliLeftRecipe } from '../../items/recipes/pillarShards/fenliLeftRecipe';
import { fenliRightRecipe } from '../../items/recipes/pillarShards/fenliRightRecipe';
import { lifeFoundationRecipe } from '../../items/recipes/pillarShards/lifeFoundationRecipe';
import { mergeAverageOpposingRecipe } from '../../items/recipes/pillarShards/mergeAverageOpposingRecipe';
import { mergeAverageRecipe } from '../../items/recipes/pillarShards/mergeAverageRecipe';
import { RonghuiRecipe } from '../../items/recipes/pillarShards/ronghuiRecipe';
import { zhongLeftRecipe } from '../../items/recipes/pillarShards/zhongLeftRecipe';
import { zhongRightRecipe } from '../../items/recipes/pillarShards/zhongRightRecipe';
import { rogueTradeHubName } from '../../locations/locationNames';

const characterName = 'freeCultivatorRogueFemale3';

export const freeCultivatorRogueFemale3: Character = {
  ...freeCultivatorRogueFemale2,
  gender: 'female',
  name: characterName,
  displayName: 'Free Cultivator',
  allegiance: undefined,
  bio: 'A female cultivator roaming the land. Her own efforts have taken her far, but she resides in the North Expanse now, so who can say if life is better now.',
  condition: '1',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'pillarCreation',
      realmProgress: 'Middle',
      stats: [],
      encounters: [],
      tradeInteraction: [
        {
          introSteps: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      text: `She stops mid-step when she sees you. "I need specific pillar shards." She draws a folded list from her sleeve. "Fill it, and I'll let you pick from a range of recipes I can teach."`,
                    },
                  ],
                },
                {
                  condition: 'realm >= qiCondensation',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      text: `"I have a trade offer." She turns to face you properly. "My list is specific, and there's a fair amount of it. But the recipes I'll give in exchange are worth the effort."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      text: `"Oh, a trade? You misunderstand, I'm not here for-"`,
                    },
                    {
                      kind: 'speech',
                      character: characterName,
                      pose: 'laughing',
                      text: `"Actually, I'll humor this, if you can fulfill my request, I'll let you pick from a few recipes I know."`,
                    },
                  ],
                },
              ],
            },
          ],
          requestItems: [
            {
              item: stablizerSplitter,
              amount: 3,
            },
            {
              item: dropletRegen,
              amount: 3,
            },
            {
              item: dropletRegen,
              amount: 3,
            },
            {
              item: projectionShard,
              amount: 3,
            },
            {
              item: lifeFoundation,
              amount: 3,
            },
            {
              item: grandGemShard,
              amount: 3,
            },
            {
              item: diandengShard,
              amount: 3,
            },
            {
              item: enhanceLeft,
              amount: 1,
            },
            {
              item: enhanceRight,
              amount: 1,
            },
            {
              item: enhancer,
              amount: 1,
            },
            {
              item: craftingCapstoneGem,
              amount: 1,
            },
            {
              item: tEnhance,
              amount: 1,
            },
            {
              item: highEnhancer,
              amount: 1,
            },
            {
              item: lowEnhancer,
              amount: 1,
            },
            {
              item: combatCapstoneGem,
              amount: 1,
            },
          ],
          availableItems: [
            {
              item: fenliFrontRecipe,
              amount: 1,
            },
            {
              item: fenliLeftRecipe,
              amount: 1,
            },
            {
              item: fenliRightRecipe,
              amount: 1,
            },
            {
              item: mergeAverageOpposingRecipe,
              amount: 1,
            },
            {
              item: lifeFoundationRecipe,
              amount: 1,
            },
            {
              item: mergeAverageOpposingRecipe,
              amount: 1,
            },
            {
              item: refinedPillarRemnantDantianPillRecipe,
              amount: 1,
            },
            {
              item: refinedPillarRemnantEyesPillRecipe,
              amount: 1,
            },
            {
              item: refinedPillarRemnantFleshPillRecipe,
              amount: 1,
            },
            {
              item: refinedPillarRemnantMeridiansPillRecipe,
              amount: 1,
            },
            {
              item: refinedPillarRemnantMusclesPillRecipe,
              amount: 1,
            },
            {
              item: refinedPillarRemnantDigestionPillRecipe,
              amount: 1,
            },
            {
              item: RonghuiRecipe,
              amount: 1,
            },
            {
              item: mergeAverageRecipe,
              amount: 1,
            },
            {
              item: enhanceLeftRecipe,
              amount: 1,
            },
            {
              item: enhanceRightRecipe,
              amount: 1,
            },
            {
              item: zhongLeftRecipe,
              amount: 1,
            },
            {
              item: zhongRightRecipe,
              amount: 1,
            },
            {
              item: blastCauldronVRecipe,
              amount: 1,
            },
            {
              item: bloodMastersRegaliaRecipe,
              amount: 1,
            },
            {
              item: blossomMastersRegaliaRecipe,
              amount: 1,
            },
            {
              item: celestialMastersRegaliaRecipe,
              amount: 1,
            },
            {
              item: cloudMastersRegaliaRecipe,
              amount: 1,
            },
            {
              item: crystallineConduitRecipe,
              amount: 1,
            },
            {
              item: divinePlumageRaimentRecipe,
              amount: 1,
            },
            {
              item: ebbguardVestmentRecipe,
              amount: 1,
            },
            {
              item: fistMastersRegaliaRecipe,
              amount: 1,
            },
            {
              item: glacialMailRecipe,
              amount: 1,
            },
            {
              item: mountainLordPlateRecipe,
              amount: 1,
            },
            {
              item: weaponMastersRegaliaRecipe,
              amount: 1,
            },
          ],
          acceptSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'bowing',
              text: `"Impressive! I thought I was being obtuse enough, but it seems you called my bluff."`,
            },
            {
              kind: 'reputation',
              name: rogueTradeHubName,
              amount: '1',
              max: 'revered',
            },
          ],
          declineSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: `"Not biting? I thought so." She says while laughing.`,
            },
            {
              kind: 'exit',
            },
          ],
          cooldown: 3,
          condition: '1',
        },
      ],
      locations: [
        {
          condition: '1',
          kind: 'random',
          locations: [
            {
              location: '',
              duration: {
                min: 1,
                max: 3,
              },
            },
            {
              location: rogueTradeHubName,
              duration: {
                min: 1,
                max: 1,
              },
            },
          ],
        },
      ],
    },
  ],

};
