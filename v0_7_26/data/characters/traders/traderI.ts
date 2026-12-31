import { rallyStandard } from '../../items/battleTreasures/rallyStandard';

import { genericOldMan } from '../generic/genericOldMan';
import { Character } from '../../../types/character';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, elderly man, wrinkles, average height, thin build, stooped shoulders, long face, prominent nose, receding hairline, short salt-and-pepper hair, clean-shaven face, angular chin, plain sleeveless medium gray vest, light gray cotton robe, loose sleeves, cloth belt, loose trousers, cloth shoes, hands clasped behind back, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

import { tutorialComplete } from '../../quests/questFlags';
import {
  crossroadsName,
  liangTiaoVillageName,
  shouPlainsName,
  xiDianOutpostName,
} from '../../locations/locationNames';
import { lesserSpiritGrass } from '../../items/material/spiritGrass';
import { lesserYuheHerb } from '../../items/material/yuheHerb';
import { fruitsI } from '../../items/fruit/fruits';
import { healingPillMap } from '../../items/pills/combatPills/healingPill';
import { ironskinPillMap } from '../../items/pills/combatPills/ironskinPill';
import { innerFuryPillMap } from '../../items/pills/combatPills/innerFuryPill';
import { regenPillMap } from '../../items/pills/combatPills/regenPill';
import { eruptingDensityFormationMap } from '../../items/formation/qiDensity/eruptingDensityFormation';
import { craftControlRoomMap } from '../../house/craftControlRoom';
import { blueprintMap } from '../../items/blueprints/blueprints';
import { stabalizingFunnelReagentIRecipe } from '../../items/recipes/reagents/stabalizingFunnelReagentRecipe';
import { focusActionReagentIRecipe } from '../../items/recipes/reagents/focusActionReagentRecipe';
import { delicateActionReagentIRecipe } from '../../items/recipes/reagents/delicateActionReagentRecipe';

const characterName = 'traderI';
export const traderI: Character = {
  ...genericOldMan,
  gender: 'male',
  name: characterName,
  displayName: 'Trader (I)',
  allegiance: undefined,
  bio: 'A merchant dealing in a variety of goods. Despite being of a low realm, manages to get by through the hiring of cultivators as guards.',
  condition: tutorialComplete,
  definitions: [
    {
      condition: '1',
      kind: 'neutral',
      realm: 'bodyForging',
      realmProgress: 'Early',
      stats: [],
      encounters: [],
      shopInteraction: [
        {
          condition: '1',
          stock: {
            bodyForging: [
              {
                ...lesserSpiritGrass,
                stacks: 15,
              },
              {
                ...lesserYuheHerb,
                stacks: 5,
              },
              {
                ...healingPillMap.bodyForging,
                stacks: 5,
              },
              {
                ...ironskinPillMap.bodyForging,
                stacks: 5,
              },
              {
                ...innerFuryPillMap.bodyForging,
                stacks: 5,
              },
              {
                ...regenPillMap.bodyForging,
                stacks: 5,
              },
              ...fruitsI.map((e) => ({ ...e, stacks: 2 })),
              { ...eruptingDensityFormationMap.bodyForging, stacks: 1 },
              { ...blueprintMap[craftControlRoomMap.bodyForging.name], stacks: 1 },
              { ...stabalizingFunnelReagentIRecipe, stacks: 1, valueTier: 3 },
              { ...focusActionReagentIRecipe, stacks: 1, valueTier: 3 },
              { ...delicateActionReagentIRecipe, stacks: 1, valueTier: 3 },
            ],
            mundane: [],
            meridianOpening: [{ ...rallyStandard, stacks: 1 }],
            qiCondensation: [],
            coreFormation: [],
            pillarCreation: [],
            lifeFlourishing: [],
            worldShaping: [],
            innerGenesis: [],
            soulAscension: [],
          },
          costMultiplier: 1.2,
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
                      pose: 'bowing',
                      text: `The old man straightens up sharply and gives a deep bow. "Great one. Everything on the cart is fresh stock, good quality. Take a look, I'll make sure the price is right."`,
                    },
                  ],
                },
                {
                  condition: 'realm >= qiCondensation',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      pose: 'smiling',
                      text: `"Ah, senior cultivator! Good timing, I've restocked recently. Take a look through, the prices are fair and the quality is solid."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      pose: 'smiling',
                      text: `"Ah, a sect disciple I see. Why don't you take a look through my wares, you won't find a better deal anywhere else!"`,
                    },
                  ],
                },
              ],
            },
          ],
          exitSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'smiling',
              text: `"I hope you come back again!"`,
            },
          ],
        },
      ],
      locations: [
        {
          condition: '1',
          kind: 'wander',
          route: [
            {
              location: '',
              duration: { min: 2, max: 6 },
            },
            {
              location: liangTiaoVillageName,
              duration: { min: 0, max: 0 },
            },
            {
              location: shouPlainsName,
              duration: { min: 0, max: 0 },
            },
            {
              location: crossroadsName,
              duration: { min: 0, max: 0 },
            },
            {
              location: xiDianOutpostName,
              duration: { min: 0, max: 0 },
            },
            {
              location: '',
              duration: { min: 2, max: 6 },
            },
            {
              location: xiDianOutpostName,
              duration: { min: 0, max: 0 },
            },
            {
              location: crossroadsName,
              duration: { min: 0, max: 0 },
            },
            {
              location: shouPlainsName,
              duration: { min: 0, max: 0 },
            },
            {
              location: liangTiaoVillageName,
              duration: { min: 0, max: 0 },
            },
          ],
        },
      ],
    },
  ],
};
