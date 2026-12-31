import { CharacterRelationshipDefinition } from '../../../../types/character';
import { ziLiangName } from '../ziLiangFlags';

export const friends: CharacterRelationshipDefinition = {
  requiredApproval: 12,
  relationshipCategory: 'Friendly',
  name: 'Friends',
  tooltip:
    'Considers you a friend, and someone he can trust to have his back. Willing to help you if he can.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"Travel together? I'm sure we'll get plenty done!"`,
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"Take it away, lead the way."`,
      },
    ],
    duration: 3,
    buff: {
      canStack: false,
      stats: {
        power: {
          value: 0.14,
          scalesWithCharisma: true,
          stat: 'power',
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'damage',
          amount: {
            value: 0.07,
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
        intensity: { value: 0.07, scalesWithCharisma: true, stat: 'intensity' },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 3,
    dissolveParty: [
      {
        kind: 'speech',
        character: ziLiangName,
        text: `"I've got some tasks I need to handle, so I'll have to take my leave now."`,
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"Until next time, {forename}."`,
      },
    ],
  },
  progressionEvent: {
    name: 'Overcoming Obsessions',
    tooltip:
      "Zi Liang is getting overwhelmed by his perceived obligations to the villages he's visited. Talk to him and offer advice.",
    event: [
      {
        kind: 'text',
        text: `You find Zi Liang sitting alone, jaw tight, one hand grinding against his knee. He does not notice your approach, so you sit down next to him.`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `Get his attention by tapping his shoulder.`,
            children: [
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'startled',
                text: `Zi Liang jumps at your touch, before relaxing as he notices you. "Oh, I didn't notice you {forename}, sorry you have to see me like this.`,
              },
            ],
          },
          {
            text: `"Are you okay?"`,
            children: [
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'weary',
                text: `"Oh, {forename}, I didn't notice you walk up. I guess my head has been a little fogged as of late."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'stern',
        text: `"I've got too much to handle. I have countless requests for help, and too many people I consider friends begging me to guard their caravans. I just can't keep up and I'm lost, and worried I'm letting them down."`,
      },
      {
        kind: 'text',
        text: `Zi Liang looks up and you can see his eyes are sunken and his hair disheveled.`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"You've worked hard, <b><i>very</i></b>&nbsp;&nbsp;hard, and I really respect your efforts. But I also believe you're spread too thin."`,
            children: [],
          },
          {
            text: `"You've got the power and the means, have you considered granting the resources to them instead of forcing yourself too hard for people who seem to not care about you the way you do about them?"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'weary',
        text: `He sighs and lowers his head. "I've thought a lot about this, and I wouldn't be so stuck if the choice were so easy."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Don't be fooled by those with greed, your true friends would be understanding. They wouldn't pile blame and guilt on you."`,
            children: [
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'thoughtful',
                text: `"As I've grown stronger, they've become more dependent on me. But I don't want to believe they are using me. I think it's time I start letting them handle themselves more."`,
              },
            ],
          },
          {
            text: `"Maybe it's best to assist them as you can now, and move on."`,
            children: [
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'worried',
                text: `"Maybe you're right, but I'm worried I'll lose my reason if I don't maintain these bonds."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'thoughtful',
        text: `"The further I travel on my own path, the more my companions will dwindle, the heavens truly are cruel."`,
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"At the very least, I hope we can continue working together for as long as we can."`,
      },
      {
        kind: 'progressRelationship',
        character: ziLiangName,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"We'll advance and retreat together, your attitude and loyalty have always impressed me."`,
            children: [
              {
                kind: 'speech',
                character: ziLiangName,
                text: `"Thank you {forename}, that's put me at ease somewhat."`,
              },
            ],
          },
          {
            text: `"Of course, you'll have my back, and I'll have yours!"`,
            children: [
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'laughing',
                text: `"How fierce!" He laughs and claps you on the shoulder. "But thank you, I know I'll have a good, true friend for the years to come."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"Ahh, I feel refreshed now. I appreciate the talk {forename}. I've got a bit more thinking to do, but this has shed some light."`,
      },
    ],
  },
};
