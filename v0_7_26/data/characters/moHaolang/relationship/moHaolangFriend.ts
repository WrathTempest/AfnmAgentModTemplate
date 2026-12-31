import { CharacterRelationshipDefinition } from '../../../../types/character';
import { moHaolangName } from '../moHaolangFlags';

export const moHaolangFriend: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 18,
  name: 'Friends',
  tooltip:
    'Impressed with your persistance, worrying more about the world than you. Considers you a friend, and willing to help you when he can.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: moHaolangName,
        text: `"I can spare some time, but not long, lets make it quick."`,
      },
      {
        kind: 'speech',
        character: moHaolangName,
        pose: 'stern',
        text: `"I also won't help you unless you are in danger. You need the tempering."`,
      },
    ],
    duration: 2,
    buff: {
      canStack: false,
      stats: {
        maxbarrier: {
          value: 0.07,
          scalesWithCharisma: true,
          stat: 'maxbarrier',
        },
      },
      stacks: 1,
    },
    craftingBuff: {
      canStack: false,
      stats: {
        critchance: { value: 5, scalesWithCharisma: true, stat: undefined },
        critmultiplier: { value: 10, scalesWithCharisma: true, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 4,
    dissolveParty: [
      {
        kind: 'speech',
        character: moHaolangName,
        pose: 'weary',
        text: `"I'm out of time, I've received a request for aid, I will be going now."`,
      },
    ],
  },
  progressionEvent: {
    name: 'Destructive Woes',
    tooltip: 'Mo Haolang stands at the edge of a ruined star. He seems to be lost in thought.',
    event: [
      {
        kind: 'text',
        text: `As you approach he turns and reveals a gloomy look.`,
      },
      {
        kind: 'speech',
        character: moHaolangName,
        pose: 'stern',
        text: `"{forename}. What are you doing at this waste?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I sensed you nearby, so I came to look."`,
            children: [
              {
                kind: 'speech',
                character: moHaolangName,
                text: `"You're so free? I envy that."`,
              },
            ],
          },
          {
            text: `"I saw you in passing."`,
            children: [
              {
                kind: 'speech',
                character: moHaolangName,
                pose: 'angry',
                text: `"You came on a whim? Do you have nothing better to do?"`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: moHaolangName,
        pose: 'stern',
        text: `You see ${moHaolangName}'s demeanor darken further before he says, "The world is collapsing around you and you continue to dawdle, I truly envy you."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"That's not it, I was worried about you.`,
            children: [],
          },
          {
            text: `"I came to see if you had any tasks for me."`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: moHaolangName,
        pose: 'weary',
        text: `A flash of embarassment appears on his face before he says, "I see. You shouldn't have said such misleading words then."`,
      },
      {
        kind: 'speech',
        character: moHaolangName,
        text: `"I don't have anything for you right now, nor do I have issues personally that you can resolve."`,
      },
      {
        kind: 'speech',
        character: moHaolangName,
        pose: 'stern',
        text: `"All I can say is to hurry up. It'd be a shame for you to die because you're too weak when the end arrives."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Is it that serious?"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: moHaolangName,
        pose: 'stern',
        text: `"Is the end of the world serious? You must be joking. It isn't a matter of how bad, it is when, you fool."`,
      },
      {
        kind: 'speech',
        character: moHaolangName,
        text: `"I give you back your worries, worry about yourself. Once again, hurry up and get stronger, I don't want to see you die."`,
      },
      {
        kind: 'progressRelationship',
        character: moHaolangName,
      },
      {
        kind: 'text',
        text: `${moHaolangName}'s unique coarseness is still scathing, but you can tell he's at least opened himself up to you further than before.`,
      },
    ],
  },
};
