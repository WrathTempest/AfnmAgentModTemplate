import { rimeLamp } from '../../items/battleTreasures/rimeLamp';

import { genericOldMan } from '../generic/genericOldMan';
import { Character } from '../../../types/character';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, elderly man, wrinkles, average height, thin build, stooped shoulders, long face, prominent nose, receding hairline, short salt-and-pepper hair, clean-shaven face, angular chin, plain sleeveless medium gray vest, light gray cotton robe, loose sleeves, cloth belt, loose trousers, cloth shoes, hands clasped behind back, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

import { tutorialComplete } from '../../quests/questFlags';
import {
  crystalShoreName,
  fallingStarObservatoryName,
  gaoyuPlateauName,
  plateauCliffBaseName,
  theAscentName,
} from '../../locations/locationNames';
import { lesserSpiritGrass } from '../../items/material/spiritGrass';
import { lesserYuheHerb, yuheHerb } from '../../items/material/yuheHerb';
import { fruitsI } from '../../items/fruit/fruits';
import { shuiBlossom } from '../../items/material/shuiBlossom';
import { healingPillMap } from '../../items/pills/combatPills/healingPill';
import { innerFuryPillMap } from '../../items/pills/combatPills/innerFuryPill';
import { ironskinPillMap } from '../../items/pills/combatPills/ironskinPill';
import { regenPillMap } from '../../items/pills/combatPills/regenPill';
import { eruptingDensityFormationMap } from '../../items/formation/qiDensity/eruptingDensityFormation';
import { blueprintMap } from '../../items/blueprints/blueprints';
import { craftControlRoomMap } from '../../house/craftControlRoom';
import {
  stabalizingFunnelReagentIIRecipe,
  stabalizingFunnelReagentIRecipe,
} from '../../items/recipes/reagents/stabalizingFunnelReagentRecipe';
import {
  focusActionReagentIIRecipe,
  focusActionReagentIRecipe,
} from '../../items/recipes/reagents/focusActionReagentRecipe';
import {
  delicateActionReagentIIRecipe,
  delicateActionReagentIRecipe,
} from '../../items/recipes/reagents/delicateActionReagentRecipe';
import { imperfectAurumLantern } from '../../items/device/imperfectAurumLantern';

const characterName = 'traderII';
export const traderII: Character = {
  ...genericOldMan,
  gender: 'male',
  name: characterName,
  displayName: 'Trader (II)',
  allegiance: undefined,
  bio: 'A merchant dealing in a variety of goods. Despite being of a low realm, manages to get by through the hiring of cultivators as guards.',
  condition: tutorialComplete,
  definitions: [
    {
      condition: '1',
      kind: 'neutral',
      realm: 'meridianOpening',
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
              { ...stabalizingFunnelReagentIRecipe, stacks: 1 },
              { ...focusActionReagentIRecipe, stacks: 1 },
              { ...delicateActionReagentIRecipe, stacks: 1 },
            ],
            mundane: [],
            meridianOpening: [
              { ...rimeLamp, stacks: 1 },
              {
                ...lesserSpiritGrass,
                stacks: 30,
              },
              {
                ...yuheHerb,
                stacks: 5,
              },
              {
                ...shuiBlossom,
                stacks: 5,
              },
              {
                ...healingPillMap.meridianOpening,
                stacks: 5,
              },
              {
                ...ironskinPillMap.meridianOpening,
                stacks: 5,
              },
              {
                ...innerFuryPillMap.meridianOpening,
                stacks: 5,
              },
              {
                ...regenPillMap.meridianOpening,
                stacks: 5,
              },
              ...fruitsI.map((e) => ({ ...e, stacks: 5 })),
              { ...eruptingDensityFormationMap.meridianOpening, stacks: 1 },
              { ...blueprintMap[craftControlRoomMap.meridianOpening.name], stacks: 1 },
              { ...stabalizingFunnelReagentIIRecipe, stacks: 1, valueTier: 3 },
              { ...focusActionReagentIIRecipe, stacks: 1, valueTier: 3 },
              { ...delicateActionReagentIIRecipe, stacks: 1, valueTier: 3 },
              { ...imperfectAurumLantern, stacks: 1, valueTier: 2 },
            ],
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
                      text: `The old man goes quiet mid-breath, hands going still on the display cloth. He bows his head low and steps aside from the stall. "Honoured senior, please — browse at your ease. Whatever suits you, I will price well."`,
                    },
                  ],
                },
                {
                  condition: 'realm >= qiCondensation',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      text: `"Oh! Senior cultivator." He straightens up and gestures at the laid-out stock with a sweep of his arm. "Good that you came by. Not many of your standing take this stretch of road. Have a look — stock's fresh and everything's properly appraised."`,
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
              location: fallingStarObservatoryName,
              duration: { min: 0, max: 0 },
            },
            {
              location: theAscentName,
              duration: { min: 0, max: 0 },
            },
            {
              location: gaoyuPlateauName,
              duration: { min: 0, max: 0 },
            },
            {
              location: plateauCliffBaseName,
              duration: { min: 0, max: 0 },
            },
            {
              location: crystalShoreName,
              duration: { min: 0, max: 0 },
            },
            {
              location: '',
              duration: { min: 2, max: 6 },
            },
            {
              location: crystalShoreName,
              duration: { min: 0, max: 0 },
            },
            {
              location: plateauCliffBaseName,
              duration: { min: 0, max: 0 },
            },
            {
              location: gaoyuPlateauName,
              duration: { min: 0, max: 0 },
            },
            {
              location: theAscentName,
              duration: { min: 0, max: 0 },
            },
            {
              location: fallingStarObservatoryName,
              duration: { min: 0, max: 0 },
            },
          ],
        },
      ],
    },
  ],
};
