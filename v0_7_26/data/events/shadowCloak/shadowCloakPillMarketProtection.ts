import { GameEvent, TriggeredEvent } from '../../../types';
import { genericFemaleCultivator } from '../../characters/genericFemaleCultivator';
import { genericMaleCultivator } from '../../characters/genericMaleCultivator1';
import { genericOldMan2 } from '../../characters/genericOldMan2';
import { shenHendaGuard } from '../../characters/shenHendaGuard';
import { regenPillMap, regenPillPlusMap } from '../../items/pills/combatPills/regenPill';
import { shenHendaCityName, shenHendaCityStreetName } from '../../locations/locationNames';

const marketProtectionCount = 'marketProtectionCount';

const pillMarketProtectionEvent: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `The morning pill market is interrupted by screams. A young cultivator collapses, skin turning a sickly purple. Nearby, a suspicious merchant tries to slip away, carrying a box of unmarked pills.`,
    },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      pose: 'shouting',
      text: `"House Lin Safety Patrol! Everyone stay calm!" A guard rushes to the victim while his partner moves to intercept the fleeing merchant. "Where's your certification? Those pills haven't been safety marked!"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Save the poisoned cultivator',
          hideIfDisabled: true,
          condition: {
            kind: 'realm',
            realm: 'lifeFlourishing',
          },
          children: [
            {
              kind: 'text',
              text: `You catch the cultivator by the wrist. Purple veins darken against your fingers as you draw the poison through his skin and gather it into a hard bead above your palm. His next breath breaks into a cough. The colour drains from his face, and he pushes himself upright among the scattered pills.`,
            },
            {
              kind: 'text',
              text: `You split one pill beneath your thumb. A ring of burnt iron surrounds the medicinal core. The same black stain marks every pill in the open box. An old seller kneels beside you and spreads a worn recipe across the paving stones. Its final page continues for three stages past the merchant's copied sheet.`,
            },
            {
              kind: 'speech',
              character: genericOldMan2.name,
              pose: 'examining',
              text: `The old seller pins one finger to the matching diagram. "His copy ends at binding. Mine carries the iron out here, then seals the core." He turns the worn page toward the guard. "Three missing stages."`,
            },
            {
              kind: 'text',
              text: `Pill sellers leave their stalls and spread their copied methods beside the cracked batch. Four end on the same binding diagram. The merchant lays his box next to them, and the guard moves it from the arrest pile to the evidence cloth. Customers turn back to compare the missing pages.`,
            },
            {
              kind: 'flag',
              flag: marketProtectionCount,
              value: `${marketProtectionCount} + 1`,
              global: true,
            },
            {
              kind: 'reputation',
              name: shenHendaCityName,
              amount: '3',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Help the victim',
          condition: {
            kind: 'socialStatistic',
            stat: 'craftskill',
            amount: 150,
          },
          children: [
            {
              kind: 'text',
              text: `You recognize the symptoms - improperly refined Ironskin Pills. With the guard's help, you quickly draw out the toxins rampaging through the cultivator, dosing them with healing pills as you do. Slowly, their skin returns to a healthy hue.`,
            },
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      text: `The guard straightens his collar, eyes flicking to his partner before settling back on you. "Senior, your skill is clear. The certification requirements exist for exactly this reason. We are grateful you were here."`,
                    },
                  ],
                },
                {
                  condition: 'realm >= qiCondensation',
                  children: [
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      pose: 'smiling',
                      text: `"Good work, senior cultivator. That diagnosis was faster than anything I've seen. This is exactly why proper certification matters. Three deaths last month from black market pills."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      pose: 'smiling',
                      text: `"Good work! This is why we insist on proper certification. Last month we had three deaths from black market pills."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'reputation',
              name: shenHendaCityName,
              amount: '1',
            },
            {
              kind: 'flag',
              flag: marketProtectionCount,
              value: `${marketProtectionCount} + 1`,
              global: true,
            },
          ],
        },
        {
          text: "Examine the merchant's goods",
          condition: {
            kind: 'socialStatistic',
            stat: 'craftskill',
            amount: 200,
          },
          children: [
            {
              kind: 'text',
              text: `The pills are dangerously unstable - rushed production with contaminated materials. This could have killed dozens.`,
            },
            {
              kind: 'speech',
              character: genericMaleCultivator.name,
              pose: 'worried',
              text: `"But people can't afford the licensed pills!" The merchant protests as he's arrested. "We're just meeting demand-"`,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'stern',
              text: `"By killing people? The houses subsidize basic cultivation pills for those in need. There are proper, safe channels."`,
            },
          ],
        },
        {
          text: 'Listen to nearby discussion',
          children: [
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'weary',
              text: `"I used to think the licensing was just about control, but after my sister nearly died from a bad pill..." An older woman shakes her head. "At least the house inspections keep the worst frauds out."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: `As the guards handle the situation, a house official arrives to address the crowd.`,
    },
    {
      kind: 'speech',
      character: genericOldMan2.name,
      text: `"For those in need, the Lin House Benevolent Cultivation Initiative provides basic pills at reduced cost. There's no need to risk your lives with black market goods."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Investigate the Benevolent Cultivation Initiative stall',
          children: [
            {
              kind: 'text',
              text: `You find that while the selection is limited, they do provide essential cultivation pills at affordable prices. The quality control is strict.`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: 'Help spread awareness',
                  children: [
                    {
                      kind: 'text',
                      text: `You spend time helping direct people to legitimate, safe resources. The guards appreciate your assistance.`,
                    },
                    {
                      kind: 'reputation',
                      name: shenHendaCityName,
                      amount: '1',
                    },
                  ],
                },
                {
                  text: 'Look for hidden catches',
                  children: [
                    {
                      kind: 'text',
                      text: `While the program seems genuine, you notice they collect information about all participants. Benevolence with a side of surveillance.`,
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          text: 'Offer healing pills to the crowd',
          condition: {
            kind: 'item',
            item: regenPillMap.qiCondensation,
            alternates: [
              regenPillMap.coreFormation,
              regenPillPlusMap.qiCondensation,
              regenPillPlusMap.coreFormation,
            ],
            amount: 3,
          },
          children: [
            {
              kind: 'text',
              text: `You share some of your own safely-produced pills with those who need them.`,
            },
            {
              kind: 'removeItem',
              item: regenPillMap.qiCondensation,
              alternates: [
                regenPillMap.coreFormation,
                regenPillPlusMap.qiCondensation,
                regenPillPlusMap.coreFormation,
              ],
              amount: '3',
            },
            {
              kind: 'reputation',
              name: shenHendaCityName,
              amount: '1',
            },
            {
              kind: 'flag',
              flag: marketProtectionCount,
              value: `${marketProtectionCount} + 1`,
              global: true,
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${marketProtectionCount} >= 3`,
          children: [
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              text: `Once the commotion has quieted down, you are approached by the guards. "We could use more cultivators like you helping with safety inspections. The houses may be strict, but it's to protect people. Think about it."`,
            },
          ],
        },
      ],
    },
  ],
};

export const shadowCloakPillMarketProtectionEventTrigger: TriggeredEvent = {
  event: pillMarketProtectionEvent,
  name: 'shadowCloakPillMarketProtectionEventTrigger',
  trigger: `1`,
  triggerChance: 0.01,
  resetMonths: { min: 24, max: 36 },
  screens: ['location'],
  locations: [shenHendaCityName],
  usesCooldown: true,
};
