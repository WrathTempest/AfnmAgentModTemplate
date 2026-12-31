import { moonwellBasin } from '../../items/battleTreasures/moonwellBasin';
import { huntersCompass } from '../../items/battleTreasures/huntersCompass';
import { siegefireHammer } from '../../items/battleTreasures/siegefireHammer';

import { genericOldMan } from '../generic/genericOldMan';
import { Character } from '../../../types/character';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, elderly man, wrinkles, average height, thin build, stooped shoulders, long face, prominent nose, receding hairline, short salt-and-pepper hair, clean-shaven face, angular chin, plain sleeveless medium gray vest, light gray cotton robe, loose sleeves, cloth belt, loose trousers, cloth shoes, hands clasped behind back, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

import { tutorialComplete } from '../../quests/questFlags';
import {
  gateOfSlaughterName,
  researchCampName,
  shenHendaCityName,
} from '../../locations/locationNames';
import { fruitsIV } from '../../items/fruit/fruits';
import { healingPillMap } from '../../items/pills/combatPills/healingPill';
import { innerFuryPillMap } from '../../items/pills/combatPills/innerFuryPill';
import { ironskinPillMap } from '../../items/pills/combatPills/ironskinPill';
import { regenPillMap } from '../../items/pills/combatPills/regenPill';
import { eruptingDensityFormationMap } from '../../items/formation/qiDensity/eruptingDensityFormation';
import { craftControlRoomMap } from '../../house/craftControlRoom';
import { blueprintMap } from '../../items/blueprints/blueprints';
import { spiritFlameGrass } from '../../items/material/spiritFlameGrass';
import { moonmeldDistillation } from '../../items/material/moonmeldDistillation';
import { southernWasteEntrance } from '../../locations/coreFormation/northernWastes';
import { arcanaProducer } from '../../items/device/arcanaProducer';

const characterName = 'traderIV';
export const traderIV: Character = {
  ...genericOldMan,
  gender: 'male',
  name: characterName,
  displayName: 'Trader (IV)',
  allegiance: undefined,
  bio: 'A merchant dealing in a variety of goods. Despite being of a low realm, manages to get by through the hiring of cultivators as guards.',
  condition: tutorialComplete,
  definitions: [
    {
      condition: '1',
      kind: 'neutral',
      realm: 'coreFormation',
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
            qiCondensation: [],
            coreFormation: [
              { ...moonwellBasin, stacks: 1 },
              { ...huntersCompass, stacks: 1 },
              { ...siegefireHammer, stacks: 1 },
              {
                ...spiritFlameGrass,
                stacks: 30,
              },
              {
                ...moonmeldDistillation,
                stacks: 5,
              },
              {
                ...healingPillMap.coreFormation,
                stacks: 5,
              },
              {
                ...ironskinPillMap.coreFormation,
                stacks: 5,
              },
              {
                ...innerFuryPillMap.coreFormation,
                stacks: 5,
              },
              {
                ...regenPillMap.coreFormation,
                stacks: 5,
              },
              ...fruitsIV.map((e) => ({ ...e, stacks: 5 })),
              { ...eruptingDensityFormationMap.coreFormation, stacks: 1 },
              { ...blueprintMap[craftControlRoomMap.coreFormation.name], stacks: 1 },
              { ...arcanaProducer, stacks: 2 },
            ],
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
                      text: `His guard goes still and steps to the side without a word. The merchant unlocks the case at the back of the cart and sets it on the counter. "Best stock I carry. No pitch needed, have a look."`,
                    },
                  ],
                },
                {
                  condition: 'realm >= qiCondensation',
                  children: [
                    {
                      kind: 'speech',
                      character: characterName,
                      text: `He sets down his ledger. "Core-quality goods, properly sourced, fair price. Worth a look if you're heading further into the wastes."`,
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
                      text: `"Ah, a Nine Mountain sect disciple I see. Why don't you take a look through my wares, you won't find a better deal anywhere else!"`,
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
              location: shenHendaCityName,
              duration: { min: 0, max: 0 },
            },
            {
              location: gateOfSlaughterName,
              duration: { min: 1, max: 3 },
            },
            {
              location: southernWasteEntrance.name,
              duration: { min: 0, max: 0 },
            },
            {
              location: '',
              duration: { min: 1, max: 3 },
            },
            {
              location: researchCampName,
              duration: { min: 0, max: 2 },
            },
            {
              location: '',
              duration: { min: 2, max: 6 },
            },
          ],
        },
      ],
    },
  ],
};
