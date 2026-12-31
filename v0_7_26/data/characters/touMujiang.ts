import { Character } from '../../types/character';
import {
  fallingStarObservatoryName,
  jiaoRestStopName,
  liangTiaoVillageName,
  mausoleumGateName,
  shenHendaCityName,
  xiDianOutpostName,
} from '../locations/locationNames';

// Art prompt: 1man, solo male character, only one person, middle-aged xianxia frontier mercenary, full body, natural adult proportions, broad rugged build, sun-darkened weathered skin, shaggy ash-brown hair and thick beard, tired hard eyes, grim neutral expression, relaxed vigilant idle stance with one hand resting near a heavy gauntlet, layered brown leather and faded rust lamellar armor, fur shoulder wrap, patched travel cloak, utility belt, reinforced trousers, battered boots
import image from '../../assets/npc/touMujiang.png';
import touMujiangSmilingPose from '../../assets/npc/touMujiang-smiling.png';
import portrait from '../../assets/npc/touMujiangPortrait.png';
import { speedRoomMap } from '../house/speedRoom';
import { blueprintMap } from '../items/blueprints/blueprints';
import { defenseRoomMap } from '../house/defenseRoom';
import { critChanceRoomMap } from '../house/critChanceRoom';
import { barrierRoomMap } from '../house/barrierRoom';
import { powerRoomMap } from '../house/powerRoom';
import { toxicityRoomMap } from '../house/toxicityRoom';
import { healthReduceRoomMap } from '../house/healthReduceRoom';
import { charismaRoomMap } from '../house/charismaRoom';
import { craftIntensityRoomMap } from '../house/craftIntensityRoom';
import { craftPoolRoomMap } from '../house/craftPoolRoom';
import { craftControlRoomMap } from '../house/craftControlRoom';
import { craftCritRoomMap } from '../house/craftCritRoom';
import { ziLiangRefuseCleared } from './ziLiang/ziLiangFlags';

const touMujiangName = 'Carpenter Tou Mujiang';
export const touMujiang: Character = {
  gender: 'male',
  name: touMujiangName,
  allegiance: undefined,
  bio: 'A travelling carpenter. Glowering and without any tolerance for nonsense, he will take on any job to craft a design for a room.',
  condition: '1',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'coreFormation',
      realmProgress: 'Middle',
      stats: [],
      talkInteraction: [],
      shopInteraction: [
        {
          condition: '1',
          introSteps: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: touMujiangName,
                      text: `"Haven't built for anyone at your level. Tell me what you need."`,
                    },
                  ],
                },
                {
                  condition: 'realm >= qiCondensation',
                  children: [
                    {
                      kind: 'speech',
                      character: touMujiangName,
                      text: `"Senior cultivator. What are you looking to build?"`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: touMujiangName,
                      pose: 'smiling',
                      text: `"Looking to get something built? I'm yer man."`,
                    },
                  ],
                },
              ],
            },
          ],
          exitSteps: [
            {
              kind: 'speech',
              character: touMujiangName,
              pose: 'smiling',
              text: `"Be seeing ya."`,
            },
          ],
          stock: {
            mundane: [],
            bodyForging: [
              ...[
                blueprintMap[speedRoomMap.bodyForging.name],
                blueprintMap[defenseRoomMap.bodyForging.name],
                blueprintMap[critChanceRoomMap.bodyForging.name],
                blueprintMap[barrierRoomMap.bodyForging.name],
                blueprintMap[powerRoomMap.bodyForging.name],
                blueprintMap[toxicityRoomMap.bodyForging.name],
                blueprintMap[healthReduceRoomMap.bodyForging.name],
                blueprintMap[charismaRoomMap.bodyForging.name],
                blueprintMap[craftIntensityRoomMap.bodyForging.name],
                blueprintMap[craftPoolRoomMap.bodyForging.name],
              ].map((e) => ({ ...e, stacks: 1 })),
            ],
            meridianOpening: [
              ...[
                blueprintMap[speedRoomMap.meridianOpening.name],
                blueprintMap[defenseRoomMap.meridianOpening.name],
                blueprintMap[critChanceRoomMap.meridianOpening.name],
                blueprintMap[barrierRoomMap.meridianOpening.name],
                blueprintMap[powerRoomMap.meridianOpening.name],
                blueprintMap[toxicityRoomMap.meridianOpening.name],
                blueprintMap[healthReduceRoomMap.meridianOpening.name],
                blueprintMap[charismaRoomMap.meridianOpening.name],
                blueprintMap[craftIntensityRoomMap.meridianOpening.name],
                blueprintMap[craftPoolRoomMap.meridianOpening.name],
              ].map((e) => ({ ...e, stacks: 1 })),
            ],
            qiCondensation: [
              ...[
                blueprintMap[speedRoomMap.qiCondensation.name],
                blueprintMap[defenseRoomMap.qiCondensation.name],
                blueprintMap[critChanceRoomMap.qiCondensation.name],
                blueprintMap[barrierRoomMap.qiCondensation.name],
                blueprintMap[powerRoomMap.qiCondensation.name],
                blueprintMap[toxicityRoomMap.qiCondensation.name],
                blueprintMap[healthReduceRoomMap.qiCondensation.name],
                blueprintMap[charismaRoomMap.qiCondensation.name],
                blueprintMap[craftIntensityRoomMap.qiCondensation.name],
                blueprintMap[craftPoolRoomMap.qiCondensation.name],
              ].map((e) => ({ ...e, stacks: 1 })),
            ],
            coreFormation: [
              ...[
                blueprintMap[speedRoomMap.coreFormation.name],
                blueprintMap[defenseRoomMap.coreFormation.name],
                blueprintMap[critChanceRoomMap.coreFormation.name],
                blueprintMap[barrierRoomMap.coreFormation.name],
                blueprintMap[powerRoomMap.coreFormation.name],
                blueprintMap[toxicityRoomMap.coreFormation.name],
                blueprintMap[healthReduceRoomMap.coreFormation.name],
                blueprintMap[charismaRoomMap.coreFormation.name],
                blueprintMap[craftIntensityRoomMap.coreFormation.name],
                blueprintMap[craftPoolRoomMap.coreFormation.name],
                {
                  ...blueprintMap[craftCritRoomMap.coreFormation.name],
                  condition: ziLiangRefuseCleared,
                },
              ].map((e) => ({ ...e, stacks: 1 })),
            ],
            pillarCreation: [
              ...[
                blueprintMap[speedRoomMap.pillarCreation.name],
                blueprintMap[defenseRoomMap.pillarCreation.name],
                blueprintMap[critChanceRoomMap.pillarCreation.name],
                blueprintMap[barrierRoomMap.pillarCreation.name],
                blueprintMap[powerRoomMap.pillarCreation.name],
                blueprintMap[toxicityRoomMap.pillarCreation.name],
                blueprintMap[healthReduceRoomMap.pillarCreation.name],
                blueprintMap[charismaRoomMap.pillarCreation.name],
                blueprintMap[craftIntensityRoomMap.pillarCreation.name],
                blueprintMap[craftPoolRoomMap.pillarCreation.name],
                blueprintMap[craftControlRoomMap.pillarCreation.name],
                {
                  ...blueprintMap[craftCritRoomMap.pillarCreation.name],
                  condition: ziLiangRefuseCleared,
                },
              ].map((e) => ({ ...e, stacks: 1 })),
            ],
            lifeFlourishing: [
              ...[
                blueprintMap[speedRoomMap.lifeFlourishing.name],
                blueprintMap[defenseRoomMap.lifeFlourishing.name],
                blueprintMap[critChanceRoomMap.lifeFlourishing.name],
                blueprintMap[barrierRoomMap.lifeFlourishing.name],
                blueprintMap[powerRoomMap.lifeFlourishing.name],
                blueprintMap[toxicityRoomMap.lifeFlourishing.name],
                blueprintMap[healthReduceRoomMap.lifeFlourishing.name],
                blueprintMap[charismaRoomMap.lifeFlourishing.name],
                blueprintMap[craftIntensityRoomMap.lifeFlourishing.name],
                blueprintMap[craftPoolRoomMap.lifeFlourishing.name],
                blueprintMap[craftControlRoomMap.lifeFlourishing.name],
                {
                  ...blueprintMap[craftCritRoomMap.lifeFlourishing.name],
                  condition: ziLiangRefuseCleared,
                },
              ].map((e) => ({ ...e, stacks: 1 })),
            ],
            worldShaping: [],
            innerGenesis: [],
            soulAscension: [],
          },
          costMultiplier: 1,
        },
      ],
      encounters: [],
      locations: [
        {
          kind: 'wander',
          condition: '1',
          route: [
            {
              location: xiDianOutpostName,
              duration: { min: 1, max: 2 },
            },
            {
              location: jiaoRestStopName,
              duration: { min: 2, max: 2 },
            },
            {
              location: mausoleumGateName,
              duration: { min: 1, max: 2 },
            },
            {
              location: shenHendaCityName,
              duration: { min: 1, max: 2 },
            },
            {
              location: jiaoRestStopName,
              duration: { min: 1, max: 3 },
            },
            {
              location: xiDianOutpostName,
              duration: { min: 1, max: 2 },
            },
            {
              location: liangTiaoVillageName,
              duration: { min: 1, max: 2 },
            },
            {
              location: fallingStarObservatoryName,
              duration: { min: 1, max: 2 },
            },
            {
              location: '',
              duration: { min: 4, max: 6 },
            },
          ],
        },
      ],
    },
  ],
  image: image,
  poses: {
    smiling: touMujiangSmilingPose,
  },
  portrait: portrait,
};
