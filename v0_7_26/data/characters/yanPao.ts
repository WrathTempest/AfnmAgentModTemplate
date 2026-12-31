import { Character } from '../../types';
// Art prompt: 1woman, solo female character, only one person, young adult xianxia spear cultivator, full body, natural adult proportions, athletic build, warm medium skin, very long bright cyan hair tied in a high loose ponytail secured with a bronze hairpin, lively blue eyes, bold laughing expression, casual idle pose with a long decorated spear resting upright against one shoulder, layered teal, navy, and bronze martial robes, rounded shoulder plates, utility sash, split coat, fitted trousers, armored boots
import image from '../../assets/npc/yanPao.png';
import yanPaoSmilingPose from '../../assets/npc/yanPao-smiling.png';
import yanPaoWearyPose from '../../assets/npc/yanPao-weary.png';
import { firecrackerBombMap } from '../items/concoctions/firecrackerBomb';
import { shrapnelBombMap } from '../items/concoctions/shrapnelBomb';
import { slowburnBombMap } from '../items/concoctions/slowburnBomb';
import { quickfuseBombMap } from '../items/concoctions/quickfuseBomb';
import { clusterBombMap } from '../items/concoctions/clusterBomb';
import { incendiaryBombMap } from '../items/concoctions/incendiaryBomb';
import {
  firecrackerBombIIRecipe,
  firecrackerBombIIIRecipe,
  firecrackerBombIVRecipe,
  firecrackerBombVRecipe,
  firecrackerBombVIRecipe,
} from '../items/recipes/concoction/firecrackerBombRecipe';
import {
  shrapnelBombIIRecipe,
  shrapnelBombIIIRecipe,
  shrapnelBombIVRecipe,
  shrapnelBombVRecipe,
  shrapnelBombVIRecipe,
} from '../items/recipes/concoction/shrapnelBombRecipe';
import {
  slowburnBombIIRecipe,
  slowburnBombIIIRecipe,
  slowburnBombIVRecipe,
  slowburnBombVRecipe,
  slowburnBombVIRecipe,
} from '../items/recipes/concoction/slowburnBombRecipe';
import {
  quickfuseBombIIRecipe,
  quickfuseBombIIIRecipe,
  quickfuseBombIVRecipe,
  quickfuseBombVRecipe,
  quickfuseBombVIRecipe,
} from '../items/recipes/concoction/quickfuseBombRecipe';
import {
  clusterBombIIRecipe,
  clusterBombIIIRecipe,
  clusterBombIVRecipe,
  clusterBombVRecipe,
  clusterBombVIRecipe,
} from '../items/recipes/concoction/clusterBombRecipe';
import {
  incendiaryBombIIRecipe,
  incendiaryBombIIIRecipe,
  incendiaryBombIVRecipe,
  incendiaryBombVRecipe,
  incendiaryBombVIRecipe,
} from '../items/recipes/concoction/incendiaryBombRecipe';
import {
  deepHeianForestName,
  gaoyuPlateauName,
  jingdiRiseName,
  northernRoadName,
  refuseShowerName,
  sinnersPitName,
  spiritWellName,
  theAscentName,
  valleyOfHungrySoulsName,
} from '../locations/locationNames';
import portraitAsset from '../../assets/npc/yanPaoPortrait.png';

const characterName = 'yanPao';

export const yanPao: Character = {
  gender: 'female',
  name: characterName,
  displayName: 'Bomb Maker Yan Pao',
  allegiance: undefined,
  bio: 'A wiry young alchemist with both forearms freckled black by old burn marks and a strip of fuse cord knotted into her hair. Two crooked fingers on her left hand mark the casings she miscounted. She works out of whichever blast pit she has scraped together that month, far from any settlement that would mind the noise, and runs every test under open sky so the air stays clear enough to think in.',
  condition: 'yanPaoMet',
  definitions: [
    {
      kind: 'neutral',
      condition: 'yanPaoMet == 1',
      realm: 'pillarCreation',
      realmProgress: 'Late',
      stats: [],
      locations: [
        {
          kind: 'wander',
          condition: '1',
          route: [
            { location: deepHeianForestName, duration: { min: 1, max: 2 } },
            { location: spiritWellName, duration: { min: 1, max: 2 } },
            { location: gaoyuPlateauName, duration: { min: 1, max: 2 } },
            { location: theAscentName, duration: { min: 1, max: 2 } },
            { location: deepHeianForestName, duration: { min: 1, max: 2 } },
            { location: northernRoadName, duration: { min: 1, max: 2 } },
            { location: jingdiRiseName, duration: { min: 1, max: 2 } },
            { location: refuseShowerName, duration: { min: 1, max: 2 } },
            { location: valleyOfHungrySoulsName, duration: { min: 1, max: 2 } },
            { location: sinnersPitName, duration: { min: 1, max: 2 } },
            { location: northernRoadName, duration: { min: 1, max: 2 } },
          ],
        },
      ],
      encounters: [],
      talkInteraction: [],
      shopInteraction: [
        {
          condition: '1',
          stock: {
            mundane: [],
            bodyForging: [],
            meridianOpening: [
              { ...firecrackerBombMap.meridianOpening, stacks: 4 },
              { ...quickfuseBombMap.meridianOpening, stacks: 4 },
              { ...shrapnelBombMap.meridianOpening, stacks: 3 },
              { ...clusterBombMap.meridianOpening, stacks: 3 },
              { ...slowburnBombMap.meridianOpening, stacks: 2 },
              { ...incendiaryBombMap.meridianOpening, stacks: 3 },
              { ...firecrackerBombIIRecipe, stacks: 1 },
              { ...quickfuseBombIIRecipe, stacks: 1 },
              { ...shrapnelBombIIRecipe, stacks: 1 },
              { ...clusterBombIIRecipe, stacks: 1 },
              { ...slowburnBombIIRecipe, stacks: 1 },
              { ...incendiaryBombIIRecipe, stacks: 1 },
            ],
            qiCondensation: [
              { ...firecrackerBombMap.qiCondensation, stacks: 4 },
              { ...quickfuseBombMap.qiCondensation, stacks: 4 },
              { ...shrapnelBombMap.qiCondensation, stacks: 3 },
              { ...clusterBombMap.qiCondensation, stacks: 3 },
              { ...slowburnBombMap.qiCondensation, stacks: 2 },
              { ...incendiaryBombMap.qiCondensation, stacks: 3 },
              { ...firecrackerBombIIIRecipe, stacks: 1 },
              { ...quickfuseBombIIIRecipe, stacks: 1 },
              { ...shrapnelBombIIIRecipe, stacks: 1 },
              { ...clusterBombIIIRecipe, stacks: 1 },
              { ...slowburnBombIIIRecipe, stacks: 1 },
              { ...incendiaryBombIIIRecipe, stacks: 1 },
            ],
            coreFormation: [
              { ...firecrackerBombMap.coreFormation, stacks: 4 },
              { ...quickfuseBombMap.coreFormation, stacks: 4 },
              { ...shrapnelBombMap.coreFormation, stacks: 3 },
              { ...clusterBombMap.coreFormation, stacks: 3 },
              { ...slowburnBombMap.coreFormation, stacks: 2 },
              { ...incendiaryBombMap.coreFormation, stacks: 3 },
              { ...firecrackerBombIVRecipe, stacks: 1 },
              { ...quickfuseBombIVRecipe, stacks: 1 },
              { ...shrapnelBombIVRecipe, stacks: 1 },
              { ...clusterBombIVRecipe, stacks: 1 },
              { ...slowburnBombIVRecipe, stacks: 1 },
              { ...incendiaryBombIVRecipe, stacks: 1 },
            ],
            pillarCreation: [
              { ...firecrackerBombMap.pillarCreation, stacks: 4 },
              { ...quickfuseBombMap.pillarCreation, stacks: 4 },
              { ...shrapnelBombMap.pillarCreation, stacks: 3 },
              { ...clusterBombMap.pillarCreation, stacks: 3 },
              { ...slowburnBombMap.pillarCreation, stacks: 2 },
              { ...incendiaryBombMap.pillarCreation, stacks: 3 },
              { ...firecrackerBombVRecipe, stacks: 1 },
              { ...quickfuseBombVRecipe, stacks: 1 },
              { ...shrapnelBombVRecipe, stacks: 1 },
              { ...clusterBombVRecipe, stacks: 1 },
              { ...slowburnBombVRecipe, stacks: 1 },
              { ...incendiaryBombVRecipe, stacks: 1 },
            ],
            lifeFlourishing: [
              { ...firecrackerBombMap.lifeFlourishing, stacks: 4 },
              { ...quickfuseBombMap.lifeFlourishing, stacks: 4 },
              { ...shrapnelBombMap.lifeFlourishing, stacks: 3 },
              { ...clusterBombMap.lifeFlourishing, stacks: 3 },
              { ...slowburnBombMap.lifeFlourishing, stacks: 2 },
              { ...incendiaryBombMap.lifeFlourishing, stacks: 3 },
              { ...firecrackerBombVIRecipe, stacks: 1 },
              { ...quickfuseBombVIRecipe, stacks: 1 },
              { ...shrapnelBombVIRecipe, stacks: 1 },
              { ...clusterBombVIRecipe, stacks: 1 },
              { ...slowburnBombVIRecipe, stacks: 1 },
              { ...incendiaryBombVIRecipe, stacks: 1 },
            ],
            worldShaping: [],
            innerGenesis: [],
            soulAscension: [],
          },
          costMultiplier: 1.2,
          introSteps: [
            {
              kind: 'speech',
              character: characterName,
              text: 'She drags the pack open between you and starts lining jars up in the dirt. "Some are fast, some are loud, some throw fragments, some catch fire and stay caught." She taps the top of one jar, then another. "Tell me what you want them to do and I will pick the right one. Life is always better with a boom."',
            },
          ],
          exitSteps: [
            {
              kind: 'speech',
              character: characterName,
              pose: 'weary',
              text: 'She tugs the pack closed and crouches straight back over a new casing. "Light. Throw. Count. Just don\'t forget the second step."',
            },
          ],
        },
      ],
    },
  ],
  portrait: portraitAsset,
  image,
  poses: {
    smiling: yanPaoSmilingPose,
    weary: yanPaoWearyPose,
  },
};
