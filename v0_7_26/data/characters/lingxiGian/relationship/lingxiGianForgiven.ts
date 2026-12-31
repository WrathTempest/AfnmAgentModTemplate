import { CharacterRelationshipDefinition } from '../../../../types/character';
import { lingxiGianName } from '../lingxiGianFlags';

export const lingxiGianForgiven: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 5,
  name: 'Forgiven',
  tooltip:
    'Lingxi has begun speaking to you again, though the ease between you is gone. Trust is rebuilt slowly.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'stern',
        text: `"Fine. But do not mistake this for how things were."`,
      },
    ],
    duration: 4,
    buff: {
      canStack: false,
      stats: {
        maxtoxicity: {
          value: 0.1,
          scalesWithCharisma: true,
          stat: 'maxtoxicity',
        },
        pillsPerRound: {
          value: 1,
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
        control: { value: 0.05, scalesWithCharisma: true, stat: 'control' },
        pillsPerRound: { value: 1, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 4,
    dissolveParty: [
      {
        kind: 'speech',
        character: lingxiGianName,
        text: `"I have my own work to attend to."`,
      },
    ],
  },
  progressionEvent: {
    name: 'The Thaw',
    tooltip: 'Lingxi has asked to speak with you. She chose the place herself.',
    event: [
      {
        kind: 'text',
        text: `Lingxi is waiting at the edge of the courtyard where you last spoke, seated on the low wall with her hands in her lap. The cauldron is gone. The reagent bundles are gone. She is just sitting there, watching the street, and when she sees you she stands.`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'worried',
        text: `"I asked you here because I owe you something." She folds her arms, then unfolds them. "When you said what you said to Shiao, I shut you out. I just left."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"You had every right to."`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'thoughtful',
                text: `"Perhaps. But having the right to do something does not make it the correct thing to do." She meets your eyes. "I know that better than most."`,
              },
            ],
          },
          {
            text: `"I hurt you. I understand why you did."`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'sad',
                text: `"You did. And I made it worse by refusing to speak to you about it."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'worried',
        text: `"I was afraid." She pushes a strand of hair behind her ear, and her hand is not steady. "Not of you. Of what it meant that you could hurt me that badly." She stops, jaw tight.`,
      },
      {
        kind: 'text',
        text: `A cart rattles past the archway in the silence, and Lingxi's hands press flat against her thighs.`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'sad',
        text: `She straightens. "I handled it badly. I know that." Her gaze drops to the flagstones, then comes back to you. "I am not ready for things to go back to how they were. But I want to stop acting like I do not care whether they do."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I'll earn it back. However long it takes."`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'smiling',
                text: `The corner of her mouth twitches. "I will hold you to that. Again."`,
              },
            ],
          },
          {
            text: `"I missed you."`,
            children: [
              {
                kind: 'speech',
                character: lingxiGianName,
                pose: 'blushing',
                text: `Lingxi looks away, and you catch the faint colour rising in her cheeks before she masters it. "I know. I missed you too. Do not make me say it twice."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'text',
        text: `She reaches out and takes your hand, the grip careful, and holds on for a moment before letting go to pick up her satchel from beside the wall.`,
      },
      {
        kind: 'speech',
        character: lingxiGianName,
        pose: 'smug',
        text: `"Walk with me. I need reagents, and you are carrying the heavy ones."`,
      },
      {
        kind: 'progressRelationship',
        character: lingxiGianName,
      },
    ],
  },
};
