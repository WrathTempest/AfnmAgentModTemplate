import { CharacterRelationshipDefinition } from '../../../../types/character';
import { moHaolangName } from '../moHaolangFlags';

export const moHaolangAcquaintance: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 15,
  name: 'Acquaintance',
  tooltip:
    'Doubtful of your use, but cautiously optimistic about your potential. Interact with and help Mo Haolang more to earn his approval.',
  progressionEvent: {
    name: 'Otherworldly Duty',
    tooltip: 'Mo Haolang is reviewing star patterns. Maybe aiding him will bring you closer.',
    event: [
      {
        kind: 'text',
        text: `As you approach ${moHaolangName}, he looks up and acknowledges you.`,
      },
      {
        kind: 'speech',
        character: moHaolangName,
        text: `"{forename}, what do you need, I'm a bit busy here."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I came to help out."`,
            children: [
              {
                kind: 'speech',
                character: moHaolangName,
                pose: 'thoughtful',
                text: `"And what will someone of your calibre be able to do?"`,
              },
            ],
          },
          {
            text: `"You look like you could use a hand."`,
            children: [
              {
                kind: 'speech',
                character: moHaolangName,
                pose: 'angry',
                text: `"I don't <i>need</i> help, and certainly not from someone I'm yet to trust."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: moHaolangName,
        text: `"But if you're so keen to be put to work, then sort those documents over there. I need star charts and impact zones from up to 20 years ago, any older and it will be pointless to me."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Gladly."`,
            children: [],
          },
          {
            text: `"If it can be of assistance."`,
            children: [],
          },
        ],
      },
      {
        kind: 'text',
        text: `Hours pass sunk in the mundane work when finally you reach the end of the stack. Discarding the final piece, it, like many of the others, is of no use to ${moHaolangName}.`,
      },
      {
        kind: 'speech',
        character: moHaolangName,
        pose: 'pointing',
        text: `"Done? Good. Then you can leave."`,
      },
      {
        kind: 'text',
        text: `His dismissal stings, but at least you were able to help. Even if only a little.`,
      },
      {
        kind: 'speech',
        character: moHaolangName,
        pose: 'shouting',
        text: `As you are walking out the threshold, he calls out one final statement. "You saved me quite some time, so I thank you for that."`,
      },
      {
        kind: 'progressRelationship',
        character: moHaolangName,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Just glad I could help."`,
            children: [],
          },
          {
            text: `"You're welcome."`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: moHaolangName,
        text: `"Hmph, whatever you say."`,
      },
    ],
  },
};
