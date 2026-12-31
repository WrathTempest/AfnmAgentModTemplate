import { CharacterRelationshipDefinition } from '../../../../types/character';
import { shenTianCourtName } from '../../../locations/locationNames';
import { beishiJiFriendsFlag, beishiJiName } from '../beishiJiFlags';

export const friends: CharacterRelationshipDefinition = {
  requiredApproval: 10,
  relationshipCategory: 'Friendly',
  name: 'Friends',
  tooltip:
    'Considers you a friend, and someone she can trust to help her when they can. Willing to help you if she can.',
  followCharacter: {
    formParty: [
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'laughing',
        text: `"Travel together? I thought you'd never ask!"`,
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'blushing',
        text: `"I'll make sure to stick to you like glue {forename}."`,
      },
    ],
    duration: 3,
    buff: {
      canStack: false,
      stats: {
        maxbarrier: {
          value: 0.07,
          scalesWithCharisma: true,
          stat: 'maxbarrier',
        },
      },
      beforeTechniqueEffects: [
        {
          kind: 'heal',
          amount: {
            value: 0.105,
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
        successChanceBonus: { value: 0.04, scalesWithCharisma: true, stat: undefined },
        itemEffectiveness: { value: 4, scalesWithCharisma: true, stat: undefined },
      },
      effects: [],
      stacks: 1,
      displayLocation: 'none',
    },
    cooldown: 3,
    dissolveParty: [
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'serious',
        text: `"If I'm gone too long, the city may revoke my position, so I must be heading back."`,
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'smiling',
        text: `"Until next time, {forename}. I had a blast."`,
      },
    ],
  },
  progressionEvent: {
    name: 'Peace with the Nobles',
    tooltip:
      "Beishi Ji has been hiding her true feelings about nobles. She's been trying to ignore it, but the past betrayal still weighs on her mind. Talk to her and provide advice.",
    event: [
      {
        kind: 'text',
        text: `You find ${beishiJiName} sitting on a bench gazing up at the floating ethereal islands that make up the ${shenTianCourtName}. You can see her eyes have glossed slightly, lost deep in her thoughts.`,
      },
      {
        kind: 'text',
        text: `Hearing the sound of footsteps, she breaks from her reverie and turns to see you.`,
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'worried',
        text: `"{forename}..."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: '"Are you okay?"',
            children: [],
          },
          {
            text: `"What were you thinking about?"`,
            children: [],
          },
        ],
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'blushing',
        text: `${beishiJiName} looks a bit embarrassed before saying. "So you saw that huh... I... I'm not really sure what I'm feeling right now {forename}."`,
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'serious',
        text: `"I am in a good place now, objectively. I am as safe as I have ever been, given the world we live in, and I have a position that lets me pursue what I truly believe will better this world. But I'm still worried. Worried I may just be playing in the palm of someone else's hand now."`,
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'thoughtful',
        text: `"Theres so much rhetoric and discourse, rumors and conflicts every day in the city. I've seen with my own eyes the truly brave, the truly just nobles fighting to defend everyone. But I keep thinking, what if they're just doing it for themselves. What if they have to do it, and they happened to find me, and I'm a new source of stress relief they can quietly laugh about..."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Nobody can be trusted in this world."`,
            children: [
              {
                kind: 'speech',
                character: beishiJiName,
                pose: 'laughing',
                text: `"Not even you?" She laughs dryly before continuing. "I don't agree... but its hard to let trust flow after how close I came to losing everything."`,
              },
              {
                kind: 'speech',
                character: beishiJiName,
                pose: 'thoughtful',
                text: `"And somehow, even though I cursed their names until my voice was hoarse, I'm here now. Working almost directly for nobles."`,
              },
            ],
          },
          {
            text: `"If you trust no one, you'll always be lost."`,
            children: [
              {
                kind: 'speech',
                character: beishiJiName,
                pose: 'serious',
                text: `Silence reigns longer after your words, before she finally speaks up. "I don't trust anyone right now..." Her voice growing quieter before saying, "Except you, {forename}..."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'weary',
        text: `She lets out a nervous and stress filled sigh. "How am I supposed to know things won't get flipped upside down even now?"`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"You're stronger now."`,
            children: [
              {
                kind: 'speech',
                character: beishiJiName,
                pose: 'blushing',
                text: `"Maybe so, but here I am still whining about it to you."`,
              },
            ],
          },
          {
            text: `"I'm here with you."`,
            children: [
              {
                kind: 'speech',
                character: beishiJiName,
                pose: 'thoughtful',
                text: `"Am I supposed to just dump all my problems on you then, {forename}?"`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'smiling',
        text: `"With you at least, I have someone to confide in, who I don't worry will turn on me for cheap profits."`,
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'serious',
        text: `"I can't offer much in return, but I hope if you need help, you can trust I'll provide what I can."`,
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'weary',
        text: `Letting out another sigh, she continues. "Anyway, I don't know if the esteemed noble houses are truly as great as I've seen, but I'll keep doing what I'm doing. At the very least its a mutually beneficial relationship."`,
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'smiling',
        text: `"I'm sorry for being so heavy {forename}, but speaking it out loud has really helped clear my head, and get me back on track. So, thank you."`,
      },
      {
        kind: 'progressRelationship',
        character: beishiJiName,
      },
      {
        kind: 'flag',
        flag: beishiJiFriendsFlag,
        value: '1',
        global: true,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"I didn't really do anyt-"`,
            children: [
              {
                kind: 'speech',
                character: beishiJiName,
                text: `"No, it was more than enough. You listened."`,
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: beishiJiName,
        pose: 'smiling',
        text: `"Thanks for the break {forename}, but its about time for me to get back to work. Take care, I hope to see you around."`,
      },
    ],
  },
};
