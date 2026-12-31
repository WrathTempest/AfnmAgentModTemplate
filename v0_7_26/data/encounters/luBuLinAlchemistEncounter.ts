import { LocationEvent } from '../../types/location';
import { genericFemaleCultivator } from '../characters/genericFemaleCultivator';
import { healingPillMap, healingPillPlusMap } from '../items/pills/combatPills/healingPill';
import { pulseHealPillMap } from '../items/pills/combatPills/pulseHealPill';
import { recuperationPillMap } from '../items/pills/recuperationPill';

const wanderingAlchemistEncounterCooldown = 'wanderingAlchemistEncounterCooldown';

export const luBuLinAlchemistEncounter: LocationEvent = {
  rarity: 'incandescent',
  condition: `month > (${wanderingAlchemistEncounterCooldown} + 12)`,
  event: [
    {
      kind: 'text',
      text: `A peculiar scent catches your attention - medicinal herbs, but with an odd burning undertone. Following it, you spot a woman crouched beside a fallen tree, muttering to herself as she sorts through a pile of failed pills.`,
    },
    {
      kind: 'flag',
      flag: wanderingAlchemistEncounterCooldown,
      value: 'month',
      global: true,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Approach her',
          children: [
            {
              kind: 'text',
              text: `The woman startles at your approach, nearly dropping her current batch of ingredients.`,
            },
          ],
        },
        {
          text: 'Leave her be',
          children: [
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericFemaleCultivator.name,
      pose: 'startled',
      text: `"Oh! I didn't realize anyone was..." She composes herself. "Well, since you're here - would you like to buy some pills? They're perfectly good, just... slightly imperfect in appearance."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Offer advice about qi circulation',
          condition: {
            kind: 'socialStatistic',
            stat: 'craftskill',
            amount: 200,
          },
          children: [
            {
              kind: 'text',
              text: `You demonstrate the proper qi circulation pattern with a few gestures. The woman's eyes widen in understanding.`,
            },
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'startled',
              text: `"That's... how did I not see it? Here, please take these as thanks. They're my best batch yet, though that may not be saying much. I know I can do better, yet..."`,
            },
            {
              kind: 'addMultipleItem',
              items: [
                {
                  item: healingPillPlusMap.pillarCreation,
                  amount: '3',
                },
                {
                  item: pulseHealPillMap.pillarCreation,
                  amount: '2',
                },
              ],
            },
          ],
        },
        {
          text: 'Examine her failed pills',
          children: [
            {
              kind: 'text',
              text: `Your trained senses detect that despite their appearance, some of these pills actually contain surprisingly potent qi. The uncontrolled refinement process has created a few unusual but effective variants.`,
            },
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'smiling',
              text: `"Oh, you can tell? Yes, sometimes they come out stronger than intended. Too strong for most customers, but perhaps someone of more discerning tastes..."`,
            },
            {
              kind: 'addMultipleItem',
              items: [
                {
                  item: healingPillMap.coreFormation,
                  amount: '5',
                },
                {
                  item: recuperationPillMap.coreFormation,
                  amount: '1',
                },
              ],
            },
          ],
        },
        {
          text: 'Buy some pills',
          condition: {
            kind: 'money',
            amount: 25000,
          },
          children: [
            {
              kind: 'text',
              text: `You browse through her selection, picking out the more stable-looking specimens. They are powerful pills, if a bit rough around the edges.`,
            },
            {
              kind: 'money',
              amount: '-25000',
            },
            {
              kind: 'addMultipleItem',
              items: [
                {
                  item: healingPillMap.pillarCreation,
                  amount: '3',
                },
                {
                  item: pulseHealPillMap.pillarCreation,
                  amount: '1',
                },
              ],
            },
          ],
        },
        {
          text: 'Politely decline',
          children: [
            {
              kind: 'text',
              text: `You make your excuses and leave the alchemist to her work.`,
            },
            {
              kind: 'exit',
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Why are you refining pills out here?"`,
          children: [
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'smug',
              text: `"The Celadon Flame Brewers threw me out - said my methods were 'unstable' and 'dangerous.'" She scoffs. "But their rigid techniques lack inspiration! Sometimes the best discoveries come from happy accidents. and the inclusion of more exotic materials."`,
            },
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'weary',
              text: `She sighs. "Perhaps we'll meet again when I've perfected my technique... or at least made the results somewhat less explosive."`,
            },
          ],
        },
        {
          text: `"Thank you for the pills."`,
          children: [
            {
              kind: 'speech',
              character: genericFemaleCultivator.name,
              pose: 'smiling',
              text: `"No no, thank you for not dismissing a simple woman's work outright. Perhaps we'll meet again when I've perfected my technique... or at least made the results somewhat less explosive."`,
            },
          ],
        },
      ],
    },
  ],
};
