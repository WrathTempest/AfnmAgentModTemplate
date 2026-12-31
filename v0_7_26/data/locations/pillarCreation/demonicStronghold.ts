import { orichalcumIngot } from '../../items/material/orichalcumIngot';
import { eonGlass } from '../../items/material/eonGlass';
import { spiritCoreMap } from '../../items/material/spiritCore';
import type { GameLocation } from '../../../types/location';
import bg from '../../../assets/locations/bg/demonicStronghold.png';
import scene from '../../../assets/locations/isometric/demonicStronghold.jpg';
import icon from '../../../assets/locations/icon/demonicStronghold.png';
import { buildingTypeIcon } from '../buildingTypeIcon';
import terraceIcon from '../../../assets/item/transportSeal/nineMountainSeal.png';
import {
  demonicStrongholdCaptured,
  strongholdBranchEstablished,
  strongholdProjectActive,
  strongholdCultivationTier,
  strongholdWorkshopTier,
  strongholdDiscipleTier,
} from '../../quests/demonicStrongholdFlags';
import {
  ravineCultivationI,
  ravineCultivationII,
  ravineWorkshopsI,
  ravineWorkshopsII,
  ravineDisciplesI,
  ravineDisciplesII,
} from '../../quests/restoringRavineStronghold';
import { sectFavourExchange } from '../sect/sectFavourExchange';
import { sectRecipeHall } from '../sect/sectRecipeHall';
import { thirdMountain } from '../sect/thirdMountain';
import { demonicStrongholdName, nineMountainSectName } from '../locationNames';

export const demonicStronghold: GameLocation = {
  name: demonicStrongholdName,
  battleArena: 'jadeCourtyard',
  description:
    'A high wall closes the northern ravine, sheltering an estate of tiled halls and terraced gardens. Beyond the gate, broad stairs join the residential courts to the workshops and cultivation grounds. The transport terrace stands above them, cut into the cliff beside the upper hall.',
  image: bg,
  locationArt: scene,
  icon,
  size: 'small',
  screenEffect: 'dust',
  music: 'Crypt',
  ambience: 'Wind',
  position: { x: 6475, y: -4741 },
  unlocks: [],
  omniSealCondition: strongholdBranchEstablished,
  reputationName: nineMountainSectName,
  reputationCondition: demonicStrongholdCaptured,
  missions: thirdMountain.missions,
  crafting: thirdMountain.crafting,
  buildings: [
    {
      kind: 'custom',
      name: 'Branch Projects',
      icon: buildingTypeIcon.sectRegistry,
      condition: strongholdBranchEstablished,
      position: { x: 0.374585446073729, y: 0.608246383950562 },
      eventSteps: [
        {
          kind: 'text',
          text: 'You examine the plans laid out in the branch office. Each shows the proposed work beside the rooms and courtyards already in use.',
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: `${strongholdProjectActive} > 0`,
              children: [
                {
                  kind: 'text',
                  text: 'The current project is marked on the plans. Check your journal for the remaining work. Until you deliver its materials, you can cancel it there and choose another project.',
                },
                { kind: 'exit' },
              ],
            },
          ],
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `Cultivation I: annual Pillar Creation shard allocation (one year after deliveries).`,
              showCondition: `${strongholdCultivationTier} == 0`,
              children: [
                {
                  kind: 'text',
                  text: `Materials required: 30 ${orichalcumIngot.name} and 45 ${spiritCoreMap.pillarCreation.name}. Construction takes one year after delivery. You can cancel this project in your journal until you hand over the materials.`,
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: 'Reserve the craftsmen for this project.',
                      children: [
                        { kind: 'flag', flag: strongholdProjectActive, value: '1', global: true },
                        { kind: 'quest', quest: ravineCultivationI.name },
                      ],
                    },
                    { text: 'Leave the plans for now.', children: [] },
                  ],
                },
              ],
            },
            {
              text: `Cultivation II: herb field and annual Life Flourishing shard options (one year after deliveries).`,
              showCondition: `${strongholdCultivationTier} == 1`,
              condition: { kind: 'realm', realm: 'lifeFlourishing' },
              children: [
                {
                  kind: 'text',
                  text: `Materials required: 27 ${eonGlass.name} and 30 ${spiritCoreMap.lifeFlourishing.name}. Construction takes one year after delivery. You can cancel this project in your journal until you hand over the materials.`,
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: 'Reserve the craftsmen for this project.',
                      children: [
                        { kind: 'flag', flag: strongholdProjectActive, value: '1', global: true },
                        { kind: 'quest', quest: ravineCultivationII.name },
                      ],
                    },
                    { text: 'Leave the plans for now.', children: [] },
                  ],
                },
              ],
            },
            {
              text: `Cultivation III (not available in this game version).`,
              showCondition: `${strongholdCultivationTier} >= 2`,
              children: [
                {
                  kind: 'text',
                  text: 'Tier III is not available in this game version. Further expansion will be added with World Shaping.',
                },
              ],
            },
            {
              text: `Workshops I: quarterly Pillar Creation shard stock and crafting hall (one year after deliveries).`,
              showCondition: `${strongholdWorkshopTier} == 0`,
              children: [
                {
                  kind: 'text',
                  text: `Materials required: 60 ${orichalcumIngot.name} and 30 ${spiritCoreMap.pillarCreation.name}. Construction takes one year after delivery. You can cancel this project in your journal until you hand over the materials.`,
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: 'Reserve the craftsmen for this project.',
                      children: [
                        { kind: 'flag', flag: strongholdProjectActive, value: '1', global: true },
                        { kind: 'quest', quest: ravineWorkshopsI.name },
                      ],
                    },
                    { text: 'Leave the plans for now.', children: [] },
                  ],
                },
              ],
            },
            {
              text: `Workshops II: quarterly Life Flourishing shard stock and reforging hall (one year after deliveries).`,
              showCondition: `${strongholdWorkshopTier} == 1`,
              condition: { kind: 'realm', realm: 'lifeFlourishing' },
              children: [
                {
                  kind: 'text',
                  text: `Materials required: 75 ${orichalcumIngot.name} and 45 ${spiritCoreMap.lifeFlourishing.name}. Construction takes one year after delivery. You can cancel this project in your journal until you hand over the materials.`,
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: 'Reserve the craftsmen for this project.',
                      children: [
                        { kind: 'flag', flag: strongholdProjectActive, value: '1', global: true },
                        { kind: 'quest', quest: ravineWorkshopsII.name },
                      ],
                    },
                    { text: 'Leave the plans for now.', children: [] },
                  ],
                },
              ],
            },
            {
              text: `Workshops III (not available in this game version).`,
              showCondition: `${strongholdWorkshopTier} >= 2`,
              children: [
                {
                  kind: 'text',
                  text: 'Tier III is not available in this game version. Further expansion will be added with World Shaping.',
                },
              ],
            },
            {
              text: `Disciples I: 6 additional annual admissions (one year after deliveries).`,
              showCondition: `${strongholdDiscipleTier} == 0`,
              children: [
                {
                  kind: 'text',
                  text: `Materials required: 40 ${orichalcumIngot.name} and 40 ${spiritCoreMap.pillarCreation.name}. Construction takes one year after delivery. You can cancel this project in your journal until you hand over the materials.`,
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: 'Reserve the craftsmen for this project.',
                      children: [
                        { kind: 'flag', flag: strongholdProjectActive, value: '1', global: true },
                        { kind: 'quest', quest: ravineDisciplesI.name },
                      ],
                    },
                    { text: 'Leave the plans for now.', children: [] },
                  ],
                },
              ],
            },
            {
              text: `Disciples II: 12 additional annual admissions and 4 Core Formation recruits (one year after deliveries).`,
              showCondition: `${strongholdDiscipleTier} == 1`,
              condition: { kind: 'realm', realm: 'lifeFlourishing' },
              children: [
                {
                  kind: 'text',
                  text: `Materials required: 60 ${orichalcumIngot.name} and 30 ${spiritCoreMap.lifeFlourishing.name}. Construction takes one year after delivery. You can cancel this project in your journal until you hand over the materials.`,
                },
                {
                  kind: 'choice',
                  choices: [
                    {
                      text: 'Reserve the craftsmen for this project.',
                      children: [
                        { kind: 'flag', flag: strongholdProjectActive, value: '1', global: true },
                        { kind: 'quest', quest: ravineDisciplesII.name },
                      ],
                    },
                    { text: 'Leave the plans for now.', children: [] },
                  ],
                },
              ],
            },
            {
              text: `Disciples III (not available in this game version).`,
              showCondition: `${strongholdDiscipleTier} >= 2`,
              children: [
                {
                  kind: 'text',
                  text: 'Tier III is not available in this game version. Further expansion will be added with World Shaping.',
                },
              ],
            },
            { text: `Leave the plans for now.`, children: [] },
          ],
        },
      ],
    },
    {
      kind: 'mission',
      offersCraftingMissions: true,
      condition: strongholdBranchEstablished,
      position: { x: 0.7267758854822032, y: 0.1708150105234875 },
    },
    {
      ...sectFavourExchange,
      condition: strongholdBranchEstablished,
      position: { x: 0.7552487323557625, y: 0.5261336259012135 },
    },
    {
      kind: 'healer',
      condition: strongholdBranchEstablished,
      position: { x: 0.7247175053259746, y: 0.8351332228740317 },
    },
    {
      kind: 'sectRegistry',
      condition: strongholdBranchEstablished,
      position: { x: 0.7556131411414404, y: 0.3320317048049797 },
    },
    {
      kind: 'custom',
      name: 'Transport Terrace',
      icon: terraceIcon,
      condition: strongholdBranchEstablished,
      position: { x: 0.22558336551758518, y: 0.3704325825086203 },
      eventSteps: [
        {
          kind: 'text',
          text: 'You step onto the transport array. Its receiving mark names the Nine Mountain Sect.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `Travel to Nine Mountains.`,
              children: [
                {
                  kind: 'text',
                  text: 'Pressing the sigil in its center, you feel the qi activate and wrap you in warm energy. Then, a moment later, you are somewhere else.',
                },
                { kind: 'location', location: nineMountainSectName, updatePlayerLocation: true },
              ],
            },
            {
              text: `Remain at the branch.`,
              children: [
                {
                  kind: 'text',
                  text: 'You step back from the array.',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'herbField',
      condition: `${strongholdCultivationTier} >= 2`,
      position: { x: 0.4685373814892795, y: 0.8627616318122789 },
    },
    {
      kind: 'crafting',
      condition: `${strongholdWorkshopTier} >= 1`,
      position: { x: 0.36378810719224586, y: 0.3424642873136 },
    },
    {
      ...sectRecipeHall,
      condition: `${strongholdWorkshopTier} >= 1`,
      position: { x: 0.57, y: 0.25745465944203116 },
    },
    {
      kind: 'reforge',
      condition: `${strongholdWorkshopTier} >= 2`,
      position: { x: 0.5035557576588136, y: 0.40844341946173485 },
    },
    {
      kind: 'trainingGround',
      condition: `${strongholdDiscipleTier} >= 2`,
      position: { x: 0.5899662376817371, y: 0.6941753616049439 },
    },
    {
      kind: 'custom',
      name: 'Occupied Estate',
      icon: buildingTypeIcon.custom,
      condition: `${demonicStrongholdCaptured} && ${strongholdBranchEstablished} == 0`,
      eventSteps: [
        {
          kind: 'text',
          text: 'The disciples at the gate admit you to the captured estate. Beyond them, the damaged halls remain closed. The broken formation stones have been set aside for the craftsmen to examine.',
        },
      ],

      position: { x: 0.37449746471152534, y: 0.6100347797531085 },
    },
  ],
};
