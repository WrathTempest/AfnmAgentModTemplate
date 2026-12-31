import { LocationEvent } from '../../types/location';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { genericMaleCultivator3 } from '../characters/genericMaleCultivator3';
import { condensedQiElixirMap } from '../items/elixir/condensedQiElixir';
import { discardedRemnant } from '../items/material/discardedRemnant';
import { healingPillPlusMap } from '../items/pills/combatPills/healingPill';
import { shenHendaCityName } from '../locations/locationNames';
import { genericMaleLesserNoble } from '../monsters/encounterEnemies/genericMaleLesserNoble';

export const luBinExtortionEncounter: LocationEvent = {
  rarity: 'incandescent',
  condition: `hp > maxhp*0.5 && realm == 3`,
  event: [
    {
      kind: 'text',
      text: `Traveling through the tomb you pause as out of the corner of your eye you spot a weak looking young man being berated and shaken by a tall, well dressed individual behind some of the bigger merchant stalls and walls.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Ignore it.',
          children: [
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Get closer and listen in.',
          children: [],
        },
      ],
    },
    {
      kind: 'text',
      text: `You approach the pair, and begin to hear what they're discussing.`,
    },
    {
      kind: 'setMultiCharacter',
      left: [genericMaleCultivator.name],
      right: [genericMaleCultivator3.name],
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'stern',
      text: `"...before I stop being nice and force you to spit out <i>everything</i> you have, instead of just part of it."`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator3.name,
      pose: 'angry',
      text: `"I told you, I already gave you whatever I could, I need the rest of this, or I can't afford to help my family! Please have mercy!"`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'smug',
      text: `"Who cares about some peasant family? I'm a noble, you should be happy to be chosen to assist me in my needs. Now. I already warned you, I'll have to teach you the consequences."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"You've done enough, how about you back off."`,
          children: [],
        },
        {
          text: `"It seems you got a piece already, now scram before I take it back."`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'startled',
      text: `Startled and quickly whipping around, the nobleman shouts out. "Who are you! You're interupting a noble's business. Don't you know the crime you're commiting!?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I see your insignia, but it doesn't match any of the big houses. What noble house are you a scion of, <i>Young Master</i>."`,
          children: [
            {
              kind: 'speech',
              character: genericMaleCultivator.name,
              pose: 'smug',
              text: `"I need not answer you, you bumpkin. If you can't recognize it, clearly you're just a nobody like this trash as well. As such you're still interupting a noble!"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: `"I'd have continued either way, but now I care even less. Back off."`,
                  children: [],
                },
              ],
            },
          ],
        },
        {
          text: `"I can already see you aren't from the major houses, but even if you were, what you're doing is the true crime."`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'angry',
      text: `"Y-y-you insolent! If you don't leave this instant, it'll be the both of you facing my full anger, not just a warning!"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: '"Try Me."',
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'angry',
      text: `"F-fine! You asked for this!"`,
    },
    {
      kind: 'combat',
      enemies: [genericMaleLesserNoble],
      victory: [
        {
          kind: 'speech',
          character: genericMaleCultivator.name,
          text: `"How are you so strong?! No, I mean, I won't forget this!" Angrily pointing his finger at the weakened cultivator to the side. "And you! I better not see you around again, or I'll make sure I get my dues!"`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: `"You won't, or I'll make sure you give me mine."`,
              children: [],
            },
          ],
        },
        {
          kind: 'text',
          text: `The noble lets out an unsightly shriek and drops his spatial ring, before quickly flying away.`,
        },
        { kind: 'setCharacter', character: genericMaleCultivator3.name },
        {
          kind: 'addMultipleItem',
          items: [
            {
              item: healingPillPlusMap.qiCondensation,
              amount: `5`,
            },
            {
              item: condensedQiElixirMap.qiCondensation,
              amount: `1`,
            },
            {
              item: discardedRemnant,
              amount: `1`,
            },
          ],
        },
        {
          kind: 'money',
          amount: `25000`,
        },
        {
          kind: 'speech',
          character: genericMaleCultivator3.name,
          pose: 'startled',
          text: `"That, it all just... Everything happened so fast. I'm still stunned. I can't thank you enough, these resources are all I can sell to keep my family afloat. Thank you, thank you so much."`,
        },
        {
          kind: 'reputation',
          name: shenHendaCityName,
          amount: `1`,
        },
        {
          kind: 'speech',
          character: genericMaleCultivator3.name,
          text: `"I must go to my family with the rewards I've gathered, they'll be very pleased to hear the good news. Good luck in your adventures, and thank you again."`,
        },
      ],
      defeat: [],
    },
  ],
};
