import { GameEvent, TriggeredEvent } from '../../../types';
import { genericFemaleCultivator } from '../../characters/genericFemaleCultivator';
import { shenHendaGuard } from '../../characters/shenHendaGuard';
import { shenHendaCityName, shenHendaCityStreetName } from '../../locations/locationNames';

const defectorAided = 'defectorAided';

const nobleDefectorEncounter: GameEvent = {
  location: shenHendaCityStreetName,
  steps: [
    {
      kind: 'text',
      text: `A commotion breaks out in a side street. A young woman in expensive robes is surrounded by house guards. But something's off. The guards' uniforms don't quite match, and they're being far too aggressive for a simple patrol.`,
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'stern',
      text: `"You can tell my father I won't return. The teachings belong to everyone, not just those born to the right families!"`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'jadeLotusMerchantsWitnessed == 1',
          children: [
            {
              kind: 'text',
              text: `The words pull something to the surface. You remember the Jade Lotus innkeeper, hands clasped, voice barely above a murmur, turning away merchants who had traded with her for years. New regulations from the noble houses, she'd said. On this street, those same regulations wear a different shape.`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: shenHendaGuard.name,
      pose: 'stern',
      text: `One of the false guards sneers. "The young mistress doesn't understand. Accidents happen to those who defy house traditions."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Walk her through the main street',
          hideIfDisabled: true,
          condition: {
            kind: 'realm',
            realm: 'lifeFlourishing',
          },
          children: [
            {
              kind: 'text',
              text: `You step into the main street and wait. The woman comes to stand beside you. One false guard follows her out of the lane. You look back. He drops to his knees and bows until his knuckles touch the paving stones. His companions kneel behind him.`,
            },
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'offering',
              text: `The woman unpins the crest from her collar and drops it between the lead man's lowered hands. "Take that to my father."`,
            },
            {
              kind: 'text',
              text: `She walks beside you through the market. A house sedan halts across the crossing, and its attendants watch her pass with bare silk where the crest had been. The false guards remain kneeling at the mouth of the side street.`,
            },
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'stern',
              text: `She looks back from the crowded crossing. "My father chose that lane because its doors stay shut." Her hand rests over the bare patch on her collar. "Let him hear where I left his name."`,
            },
            {
              kind: 'flag',
              flag: defectorAided,
              value: `${defectorAided} + 1`,
              global: true,
            },
            {
              kind: 'reputation',
              amount: '3',
              name: shenHendaCityName,
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Step between them.',
          hideIfDisabled: true,
          condition: {
            kind: 'realm',
            realm: 'pillarCreation',
          },
          children: [
            {
              kind: 'text',
              text: `You walk into the gap between the woman and the false guards. No hand on a weapon, no words. One of the men looks at you, reads something in your bearing, and takes a step back. The other catches the movement and does the same. They exchange a glance, both reaching the same calculation in the same instant, and then they are moving, not quite running but covering ground fast, back the way they came.`,
            },
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'worried',
              text: `She watches them round the corner, then looks back at you. "Thank you. That was cleaner than I expected."`,
            },
            {
              kind: 'reputation',
              amount: '3',
              name: shenHendaCityName,
            },
            {
              kind: 'flag',
              flag: defectorAided,
              value: `${defectorAided} + 1`,
              global: true,
            },
          ],
        },
        {
          text: 'Observe the confrontation',
          children: [
            {
              kind: 'text',
              text: `You notice the woman subtly reaching for a talisman while maintaining her defiant posture. These may be hired thugs, but she's not helpless.`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: 'Prepare to back her up',
                  children: [
                    {
                      kind: 'text',
                      text: `You position yourself strategically. When she activates her talisman in a burst of light, you dart in, downing two of the guards before they can react. The woman drops the rest in a whirl of motion.`,
                    },
                    {
                      kind: 'flag',
                      flag: defectorAided,
                      value: `${defectorAided} + 1`,
                      global: true,
                    },
                  ],
                },
                {
                  text: 'Alert real city guards',
                  children: [
                    {
                      kind: 'text',
                      text: `Real guards are never far in Shen Henda. With a shout and a gesture, you summon a patrol to the scene. The false guards are quickly subdued.`,
                    },
                    {
                      kind: 'speech',
                      character: shenHendaGuard.name,
                      pose: 'stern',
                      text: `"Impersonating house guards? A serious offence. These thugs will enjoy our hospitality in the cells."`,
                    },
                    {
                      kind: 'reputation',
                      name: shenHendaCityName,
                      amount: '1',
                    },
                  ],
                },
              ],
            },
          ],
        },
        {
          text: 'Create a distraction',
          children: [
            {
              kind: 'text',
              text: `You stride forward confidently. "Ah, Young Mistress Lin! Your father is looking for you. There's an urgent matter at the auction house."`,
            },
            {
              kind: 'text',
              text: `The false guards hesitate, unsure how to handle this interruption. The woman catches on immediately.`,
            },
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'worried',
              text: `"Yes, of course. Please, lead the way. We can discuss house business later, gentlemen."`,
            },
            {
              kind: 'text',
              text: `The moment the false guards are out of earshot, she whispers her thanks, and ducks off into the crowd.`,
            },
            {
              kind: 'flag',
              flag: defectorAided,
              value: `${defectorAided} + 1`,
              global: true,
            },
          ],
        },
        {
          text: 'Examine the surroundings',
          condition: {
            kind: 'socialStatistic',
            stat: 'battlesense',
            amount: 200,
          },
          children: [
            {
              kind: 'text',
              text: `Your trained eye spots shadowy figures positioned on nearby rooftops, ready to intervene. This confrontation was anticipated.`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: 'Signal the figures',
                  children: [
                    {
                      kind: 'text',
                      text: `You make a subtle gesture. Moments later, something falls from a rooftop and the street fills with thick smoke. When it clears, the woman is gone.`,
                    },
                    {
                      kind: 'flag',
                      flag: defectorAided,
                      value: `${defectorAided} + 1`,
                      global: true,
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
      kind: 'conditional',
      branches: [
        {
          condition: `${defectorAided} >= 3`,
          children: [
            {
              kind: 'text',
              text: `After the situation resolves, you find a note tucked into your pocket: 'More and more of the younger generation see the truth. Your help in these matters is noticed and appreciated.'`,
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${defectorAided} >= 5`,
          children: [
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              text: `The woman's voice reaches you as she departs. "There's a growing movement within the houses themselves. Not all of us support the old ways. Remember that."`,
            },
          ],
        },
      ],
    },
  ],
};

export const shadowCloakNobleDefectorEncounterTrigger: TriggeredEvent = {
  event: nobleDefectorEncounter,
  name: 'shadowCloakNobleDefectorEncounterTrigger',
  trigger: `1`,
  triggerChance: 0.01,
  resetMonths: { min: 24, max: 36 },
  screens: ['location'],
  locations: [shenHendaCityName],
  usesCooldown: true,
};
