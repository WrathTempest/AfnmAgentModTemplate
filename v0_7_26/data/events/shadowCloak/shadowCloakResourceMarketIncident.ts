import { GameEvent, TriggeredEvent } from '../../../types';
import { genericFemaleCultivator } from '../../characters/genericFemaleCultivator';
import { genericMaleCultivator } from '../../characters/genericMaleCultivator1';
import { genericOldMan5 } from '../../characters/genericOldMan5';
import { shenHendaGuard } from '../../characters/shenHendaGuard';
import { arcaneLilly } from '../../items/material/arcaneLilly';
import { crimsonDewFlower } from '../../items/material/crimsonDewFlower';
import { spiritFlameGrass } from '../../items/material/spiritFlameGrass';
import { shenHendaCityName, shenHendaCityStreetName } from '../../locations/locationNames';

const resourceMarketIncident: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `The resource market is unusually tense today. Spirit herb prices have tripled since yesterday, and angry cultivators cluster around a notice board displaying new 'quality control regulations' from the noble houses.`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'angry',
      text: `"First they restricted who could grow spirit herbs, now they're saying only 'licensed appraisers' can grade them? They're strangling us common cultivators!"`,
    },
    {
      kind: 'text',
      text: `Near the back of the market, you notice merchants quietly selling herbs under the counter - clearly unlicensed goods at reasonable prices. A house guard is watching the transactions while making notes.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Put the regulations to their own test',
          hideIfDisabled: true,
          condition: {
            kind: 'realm',
            realm: 'lifeFlourishing',
          },
          children: [
            {
              kind: 'text',
              text: `You take a sealed bundle from a licensed stall and an unsealed bundle from beneath the merchant's counter. You set them side by side on the inspection table, directly under the guard's testing needle. He looks at you, lights the burner, and pierces one stem from each bundle. Both release the same clear blue flame.`,
            },
            {
              kind: 'speech',
              character: shenHendaGuard.name,
              pose: 'examining',
              text: `The guard wipes the needle and tests both stems again. Blue flame rises in matching tongues. "Both samples meet the same grade, Senior."`,
            },
            {
              kind: 'text',
              text: `The merchant brings his baskets onto the counter. Buyers form a queue at the table and place each purchase beneath the needle. The guard's notebook fills with matching grades. He stamps the tested bundles, and the merchant sells them at yesterday's prices beneath the board that still demands three times as much.`,
            },
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'offering',
              text: `A woman at the head of the queue pushes a small pouch of spirit stones across the counter. "Enough for my daughter's breakthrough herbs at yesterday's price. Test those first."`,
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
          text: 'Investigate the merchants',
          condition: {
            kind: 'socialStatistic',
            stat: 'craftskill',
            amount: 150,
          },
          children: [
            {
              kind: 'text',
              text: `Examining their goods, you realize these aren't just unlicensed herbs - they're from the forbidden Spirit Gardens that line the edge of the Valley of Hungry Souls. High in qi, but technically illegal to harvest.`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: 'Buy some herbs discretely',
                  condition: {
                    kind: 'money',
                    amount: 15000,
                  },
                  children: [
                    {
                      kind: 'text',
                      text: `You make your purchase carefully. The quality is exceptional - no wonder the houses want to control this supply.`,
                    },
                    {
                      kind: 'money',
                      amount: '-15000',
                    },
                    {
                      kind: 'addMultipleItem',
                      items: [
                        {
                          item: arcaneLilly,
                          amount: '2',
                        },
                        {
                          item: crimsonDewFlower,
                          amount: '10',
                        },
                      ],
                    },
                  ],
                },
                {
                  text: 'Warn them about the guard',
                  children: [
                    {
                      kind: 'text',
                      text: `The merchants quickly pack up their goods, leaving you a small token of appreciation.`,
                    },
                    {
                      kind: 'addItem',
                      item: spiritFlameGrass,
                      amount: '12',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          text: 'Listen to the crowd',
          children: [
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'worried',
              text: `"My daughter's breakthrough is next week - how am I supposed to afford the materials now? These new 'quality' stamps cost more than the herbs themselves!"`,
            },
            {
              kind: 'speech',
              character: genericMaleCultivator.name,
              pose: 'worried',
              text: `"Quiet! They say the Shadow Cloak has spirit herb fields hidden in the mountains. Just need to find the right person to ask..."`,
            },
          ],
        },
        {
          text: 'Approach the guard',
          children: [
            {
              kind: 'conditional',
              branches: [
                {
                  condition: 'realm >= pillarCreation',
                  children: [
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      pose: 'stern',
                      text: `The guard's notepad closes before he finishes turning around. "Senior cultivator. If you have observed anything irregular in the market today, this patrol would be grateful to hear it."`,
                    },
                  ],
                },
                {
                  condition: 'realm >= coreFormation',
                  children: [
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      pose: 'bowing',
                      text: `The guard straightens when he notices you, notepad closing. "Senior cultivator. There have been some concerning trades today - unlicensed herbs, potentially dangerous. If you have information on any of it, the houses compensate well for reliable reports."`,
                    },
                  ],
                },
                {
                  condition: '1',
                  children: [
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      text: `"Concerned citizen? Good. These regulations protect people. Last month we had three deaths from improperly graded spirit herbs. Of course, if you have information about illegal trading..." He pats his money pouch suggestively.`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: 'Accept his offer and report the merchants',
                  children: [
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      pose: 'smiling',
                      text: `"Good choice. I'll make sure the houses know of your cooperation." He takes your information and moves to arrest the merchants, who are quickly taken away in chains.`,
                    },
                    {
                      kind: 'money',
                      amount: '25000',
                    },
                    {
                      kind: 'reputation',
                      name: shenHendaCityName,
                      amount: '1',
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
                {
                  text: 'Decline politely',
                  children: [
                    {
                      kind: 'text',
                      text: `You make your excuses and move on, leaving the guard to return to his surveillance.`,
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      kind: 'text',
      text: `A merchant begins arguing loudly with a licensed appraiser about herb grades. The crowd grows more agitated.`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'stern',
      text: `"This is resplendent grade, and you know it! You're just marking it down so your noble friends can buy it cheap!"`,
    },
    {
      kind: 'speech',
      character: genericOldMan5.name,
      pose: 'angry',
      text: `"How dare you accuse me of such base corruption! I am a licensed appraiser, I would not sully my profession with such tricks. Improperly graded herbs can kill!"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Offer to mediate',
          condition: {
            kind: 'socialStatistic',
            stat: 'charisma',
            amount: 1000,
          },
          children: [
            {
              kind: 'text',
              text: `Using your expertise, you help negotiate a fair assessment. Both sides seem relieved to avoid escalation.`,
            },
            {
              kind: 'reputation',
              name: shenHendaCityName,
              amount: '2',
            },
          ],
        },
        {
          text: 'Leave the market',
          children: [
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
  ],
};

export const shadowCloakResourceMarketIncidentTrigger: TriggeredEvent = {
  event: resourceMarketIncident,
  name: 'shadowCloakResourceMarketIncidentTrigger',
  trigger: `1`,
  triggerChance: 0.01,
  resetMonths: { min: 24, max: 36 },
  screens: ['location'],
  locations: [shenHendaCityName],
  usesCooldown: true,
};
