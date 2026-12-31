import { CharacterRelationshipDefinition } from '../../../../types/character';
import { liangTiaoVillageName } from '../../../locations/locationNames';
import { ziLiangName } from '../ziLiangFlags';

export const ziLiangTrueSibling: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 5,
  name: 'True Sibling',
  tooltip:
    'You and Zi Liang are bound not by blood but by a shared purpose that runs just as deep.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"Together we can help twice as many people!"`,
      },
    ],
    duration: 5,
    buff: {
      canStack: false,
      stats: {
        power: {
          value: 0.24,
          scalesWithCharisma: true,
          stat: 'power',
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.175,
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
        intensity: { value: 0.11, scalesWithCharisma: true, stat: 'intensity' },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 3,
    supportsJoiningParty: true,
    dissolveParty: [
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'worried',
        text: `"I need to check on those villages I told you about. But I'll find you when I return."`,
      },
    ],
  },
  progressionEvent: {
    name: 'Ink and Memory',
    tooltip: 'Zi Liang has sent word that something has changed at the shrine.',
    locationOverride: liangTiaoVillageName,
    event: [
      {
        kind: 'text',
        text: 'Zi Liang meets you on the road outside the village, dust on his boots and dark circles under his eyes. He is smiling.',
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"Come to the shrine. I want you to see something before anyone else does."`,
      },
      {
        kind: 'text',
        text: 'The wall of names is the same, hundreds of careful characters, every one a person who died reaching for the cultivation that was kept from them. But beside the shrine, where before there was only empty ground, a second wall of rough-cut stone has gone up, freshly placed.',
      },
      {
        kind: 'speech',
        character: ziLiangName,
        text: `"The village elders helped me build it last week." He walks to it and traces a row of names near the top. "These are cultivators who made it. Common folk, no sect backing, no noble blood. Just people who learned the right way and lived."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Read some of the names.',
            children: [
              {
                kind: 'text',
                text: 'You move along the wall slowly. The carving is rough in places, done by different hands, but every name is clear. You recognize two of them from the group you both treated months ago.',
              },
            ],
          },
          {
            text: `"You built a wall of the living."`,
            children: [
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'thoughtful',
                text: `"It felt wrong to only record the losses."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"The old wall will stay. We don't forget. But I wanted proof that the dying isn't the whole story."`,
      },
      {
        kind: 'text',
        text: "He pulls a small brush and ink block from his coat. His name is already on the wall of losses, added the day the shrine was built. He hasn't put his name on the new wall.",
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'offering',
        text: `"I haven't added my name to this one yet. I was waiting." He holds the brush out to you. "Your name should be on this wall, {forename}. You've helped more people than you know."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Write your name.',
            children: [
              {
                kind: 'text',
                text: 'You take the brush. The stone is warm from the afternoon sun. When you hand it back, Zi Liang adds his name directly beside yours.',
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'thoughtful',
        text: `"There." He steps back and looks at both walls together, the dead and the living, side by side in the same stone.`,
      },
      {
        kind: 'progressRelationship',
        character: ziLiangName,
      },
      {
        kind: 'text',
        text: 'You stay until the light begins to fail, talking about the villages he visited last month and the ones still on his list. On the walk back, he points out a house where a woman he treated is teaching her daughter to circulate qi safely. The ink on your name is already dry by the time you look back at the wall.',
      },
    ],
  },
};
