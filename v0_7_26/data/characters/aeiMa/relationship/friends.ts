import { CharacterRelationshipDefinition } from '../../../../types/character';
import { aeiMaName } from '../aeiMaFlags';

export const friends: CharacterRelationshipDefinition = {
  requiredApproval: 12,
  relationshipCategory: 'Friendly',
  name: 'Friends',
  tooltip:
    'Considers you to be a reliable friend and ally within the sect, and is willing to help you as much as she can.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Go on an adventure with you? Sure! I would love to."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        text: `"Lead on."`,
      },
    ],
    duration: 3,
    buff: {
      canStack: false,
      stats: {
        critchance: {
          value: 5,
          scalesWithCharisma: true,
          stat: undefined,
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.14,
            scalesWithCharisma: true,
            stat: 'power',
          },
        },
      ],
      stacks: 1,
    },
    craftingBuff: {
      canStack: false,
      stats: {
        qiCostReduction: { value: 4, scalesWithCharisma: true, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 3,
    dissolveParty: [
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'serious',
        text: `"It's been fun, but I need to focus on my own cultivation for a while."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"I'll see you later, {forename}."`,
      },
    ],
  },
  progressionEvent: {
    name: 'Impossible standard',
    tooltip: "Aei Ma seems frustrated about something. Talk to her to see what's wrong.",
    event: [
      {
        kind: 'text',
        text: 'As the sun dips below the horizon, painting the sky in hues of orange and purple, you find Aei Ma sitting against a rock. Her jaw is set tight, her shoulders rigid, and as you near her you can see she is wounded, her robes stained by blood and her hands clenched into fists.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'weary',
        text: `"-amn it. Damn it all... I shouldn't have messed up... I'm better than this..." She mutters softly to herself, before swallowing another pill.`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Are you alright?"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'shrugging',
                text: `Aei Ma shrugs. "I'll be fine, once the pills kick in. It's nothing life-threatening. I made a mistake, and an Alpha got me good. It even got away after, which really pisses me off."`,
              },
            ],
          },
          {
            text: `"What happened?"`,
            children: [
              {
                kind: 'speech',
                character: aeiMaName,
                pose: 'serious',
                text: `"I made a mistake, and an Alpha got me good. It even got away after, which really pisses me off."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'weary',
        text: `Leaning back against the rock, she lets out a long sigh. "I'm supposed to be the strong one, the adventurer, the fighter. Yet here I am, beaten by a mere... beast." Her voice trembles as she speaks.`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"You are not weak. Simply facing these beasts is more than most could do."`,
            children: [],
          },
          {
            text: `"Every cultivator faces setbacks along their path. What matters is how we learn and grow from them."`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `She gives you a weak smile. "Thank you. I guess I know that, deep down, but I always feel I can do more, <i>should</i> do more."`,
      },
      {
        kind: 'text',
        text: 'Sitting beside her, you place a hand on her shoulder. Aei Ma looks at you, then lets out another heavy sigh, the tension in her jaw slowly loosening.',
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'worried',
        text: `"It's just hard. I've always prided myself on my strength and resilience, and to feel that slip away... it's disheartening. What am I, if not strong? What value do I have, if it isn't to fight?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"You are Aei Ma. And that is enough."`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'laughing',
        text: `She lets out a little laugh, and bumps her shoulder into you. "Fine, I guess that will have to do, for now." She raises her hand to the sky, clenching it as if to capture the sun. "But I will work even harder from now on, push myself further. Then, one day, I will be the strongest."`,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `Turning to look at you, she smiles, her usual brightness shining through once more. "With a great friend like you by my side, how could I not be?"`,
      },
      {
        kind: 'progressRelationship',
        character: aeiMaName,
      },
      {
        kind: 'speech',
        character: aeiMaName,
        pose: 'smiling',
        text: `"Now, I should get to the healer before I ruin these robes any further. Thank you for the talk, {forename}."`,
      },
    ],
  },
};
