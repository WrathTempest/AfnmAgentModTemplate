import { mulchBrazier } from '../../items/battleTreasures/mulchBrazier';

import { genericOldMan } from '../generic/genericOldMan';
import { Character } from '../../../types/character';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, elderly man, wrinkles, average height, thin build, stooped shoulders, long face, prominent nose, receding hairline, short salt-and-pepper hair, clean-shaven face, angular chin, plain sleeveless medium gray vest, light gray cotton robe, loose sleeves, cloth belt, loose trousers, cloth shoes, hands clasped behind back, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

import { tutorialComplete } from '../../quests/questFlags';
import {
  jiaoRestStopName,
  mausoleumGateName,
  northernRoadName,
  shanluFoothillsName,
  shenHendaCityName,
} from '../../locations/locationNames';
import { greaterSpiritGrass } from '../../items/material/spiritGrass';
import { fruitsIII } from '../../items/fruit/fruits';
import { healingPillMap } from '../../items/pills/combatPills/healingPill';
import { innerFuryPillMap } from '../../items/pills/combatPills/innerFuryPill';
import { ironskinPillMap } from '../../items/pills/combatPills/ironskinPill';
import { regenPillMap } from '../../items/pills/combatPills/regenPill';
import { jiankangDistillation } from '../../items/material/jiankang';
import { eruptingDensityFormationMap } from '../../items/formation/qiDensity/eruptingDensityFormation';
import { craftControlRoomMap } from '../../house/craftControlRoom';
import { blueprintMap } from '../../items/blueprints/blueprints';
import { aurumProducer } from '../../items/device/aurumProducer';

const characterName = 'traderIII';
export const traderIII: Character = {
  ...genericOldMan,
  gender: 'male',
  name: characterName,
  displayName: 'Trader (III)',
  allegiance: undefined,
  bio: 'A merchant dealing in a variety of goods. Despite being of a low realm, manages to get by through the hiring of cultivators as guards.',
  condition: tutorialComplete,
  definitions: [
    {
      condition: '1',
      kind: 'neutral',
      realm: 'qiCondensation',
      realmProgress: 'Late',
      stats: [],
      encounters: [],
      shopInteraction: [
        {
          condition: '1',
          stock: {
            bodyForging: [],
            mundane: [],
            meridianOpening: [],
            qiCondensation: [
              { ...mulchBrazier, stacks: 1 },
              {
                ...greaterSpiritGrass,
                stacks: 30,
              },
              {
                ...jiankangDistillation,
                stacks: 5,
              },
              {
                ...healingPillMap.qiCondensation,
                stacks: 5,
              },
              {
                ...ironskinPillMap.qiCondensation,
                stacks: 5,
              },
              {
                ...innerFuryPillMap.qiCondensation,
                stacks: 5,
              },
              {
                ...regenPillMap.qiCondensation,
                stacks: 5,
              },
              ...fruitsIII.map((e) => ({ ...e, stacks: 5 })),
              { ...eruptingDensityFormationMap.qiCondensation, stacks: 1 },
              { ...blueprintMap[craftControlRoomMap.qiCondensation.name], stacks: 1 },
              { ...aurumProducer, stacks: 2 },
            ],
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
                      text: `He sees you coming and straightens behind his cart, giving a quick nod to his guard to step back. "Welcome, honoured one. Good stock on the cart today, all properly sourced and appraised. Take your time, I'll see the price is right."`,
                    },
                  ],
                },
                {
                  condition: 'realm >= qiCondensation',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      pose: 'bowing',
                      text: `"Ah, a senior cultivator." He puts his ledger down and nods. "Don't see many of your rank on this road. Good stock today, fairly priced. Worth your time to have a look."`,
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
              location: northernRoadName,
              duration: { min: 0, max: 0 },
            },
            {
              location: jiaoRestStopName,
              duration: { min: 1, max: 3 },
            },
            {
              location: shanluFoothillsName,
              duration: { min: 0, max: 0 },
            },
            {
              location: mausoleumGateName,
              duration: { min: 0, max: 2 },
            },
            {
              location: shenHendaCityName,
              duration: { min: 0, max: 2 },
            },
            {
              location: '',
              duration: { min: 2, max: 6 },
            },
            {
              location: mausoleumGateName,
              duration: { min: 0, max: 0 },
            },
            {
              location: shanluFoothillsName,
              duration: { min: 0, max: 0 },
            },
            {
              location: jiaoRestStopName,
              duration: { min: 0, max: 0 },
            },
          ],
        },
      ],
    },
  ],
};
