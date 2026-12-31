import { CharacterRelationshipDefinition } from '../../../../types/character';
import { liangTiaoVillageName } from '../../../locations/locationNames';
import { ziLiangName } from '../ziLiangFlags';
import { genericFemaleCultivator } from '../../genericFemaleCultivator';

export const swornSibling: CharacterRelationshipDefinition = {
  relationshipCategory: 'Friendly',
  requiredApproval: 20,
  name: 'Sworn Sibling',
  tooltip:
    'The two of you share an unshakeable bond, forged through shared purpose and understanding.',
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
        intensity: { value: 0.1, scalesWithCharisma: true, stat: 'intensity' },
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
        pose: 'worried',
        text: `"I need to check on those villages I told you about. But I'll find you when I return."`,
      },
    ],
  },
  progressionEvent: {
    name: 'Paths of the Common Heart',
    tooltip: 'Zi Liang has made a breakthrough in his research and wants to share it with you.',
    event: [
      {
        kind: 'location',
        location: liangTiaoVillageName,
      },
      {
        kind: 'text',
        text: "Zi Liang is kneeling at the front of the teaching hall with a circle of common folk sitting cross-legged around him. A farmer with soil still on his knees, a woman with a merchant's abacus tucked into her belt, a boy who cannot be older than fourteen. All of them are breathing in the same slow rhythm, eyes closed.",
      },
      {
        kind: 'speech',
        character: ziLiangName,
        text: `"You're just in time." He holds up a hand for you to wait. "Watch."`,
      },
      {
        kind: 'text',
        text: 'At his signal, the group shifts their breathing pattern. The air above the circle stirs, a faint heat haze, and you can feel qi moving through the room in slow, uneven pulses. Rough, unpracticed, but real. None of them seize. None of them fall.',
      },
      {
        kind: 'speech',
        character: genericFemaleCultivator.name,
        pose: 'startled',
        text: `"That was it? That was qi?" She looks at her own hands, turning them over. "I thought it would hurt."`,
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'stern',
        text: `"That's enough for today," Zi Liang tells the group. "Remember what I taught you about moderation. Small steps, taken carefully."`,
      },
      {
        kind: 'text',
        text: 'The group files out one by one, each dropping a single copper coin on the mat beside Zi Liang. The pile barely covers his palm.',
      },
      { kind: 'pose', character: ziLiangName, pose: 'thoughtful' },
      {
        kind: 'text',
        text: 'Zi Liang leads you up a hill path as the sun drops behind the ridge. The shrine at the top is a single stone wall under a wooden overhang, smoke curling from a stick of incense at its base. Hundreds of names cover the stone in neat columns, the oldest faded to grey.',
      },
      {
        kind: 'speech',
        character: ziLiangName,
        text: `"Every name here is someone who died trying to cultivate." His finger rests on a name near the center of the wall, the characters worn smooth. "This was my father."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Is this why you fight so hard to help others?"`,
            children: [
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'serious',
                text: `"He died in his second attempt at the qi condensation stage. No teacher, no technique manual. Just what he'd overheard from a passing disciple." Zi Liang pulls his hand back from the wall. "I had a teacher. That's the only difference between us."`,
              },
            ],
          },
          {
            text: `"He would be proud of what you've achieved"`,
            children: [
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'thoughtful',
                text: `Zi Liang is quiet for a long moment. "He never got past the first stage. But he used to sit with the neighbors' children and teach them breathing exercises he'd pieced together from scraps." He looks at the teaching hall below. "I just built a bigger room."`,
              },
            ],
          },
        ],
      },
      { kind: 'pose', character: ziLiangName, pose: 'offering' },
      {
        kind: 'text',
        text: 'He takes out a small brush and ink, offering them to you.',
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'offering',
        text: `"I've never asked anyone else this before." He holds the brush out toward you. "Would you add your name? Not as one who fell. As someone who swears to keep this wall from growing." He meets your eyes. "It would mean a lot. To them, and to me."`,
      },
      {
        kind: 'text',
        text: 'The brush is warm from his hand. The ink smells sharp and fresh against the old incense smoke.',
      },
      {
        kind: 'choice',
        choices: [
          {
            text: 'Write your name and take his hand (Become Lovers)',
            children: [
              { kind: 'pose', character: ziLiangName, pose: 'blushing' },
              {
                kind: 'text',
                text: 'You write your name below the last column and set the brush down. Your hand finds his before the ink dries.',
              },
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'serious',
                text: `Zi Liang's grip tightens around your fingers. "I've been carrying this alone for a long time." His thumb traces across your knuckles. "I don't want to anymore."`,
              },
              {
                kind: 'choice',
                choices: [
                  {
                    text: `"Two paths are stronger than one"`,
                    children: [
                      { kind: 'pose', character: ziLiangName, pose: 'blushing' },
                      {
                        kind: 'text',
                        text: 'He pulls you close. The incense smoke drifts between you and the wall of names, and his heartbeat is steady against your chest.',
                      },
                      {
                        kind: 'selectRelationshipPath',
                        character: ziLiangName,
                        path: 'lovers',
                      },
                      { kind: 'pose', character: ziLiangName, pose: 'smiling' },
                      {
                        kind: 'text',
                        text: 'You stay at the shrine until the first stars show above the ridge. The names on the wall catch the last light before the overhang throws them into shadow.',
                      },
                    ],
                  },
                ],
              },
            ],
          },
          {
            text: 'Write your name and bow respectfully (Stay Friends)',
            children: [
              { kind: 'pose', character: ziLiangName, pose: 'serious' },
              {
                kind: 'text',
                text: 'You write your name with reverence and bow to the shrine. Zi Liang bows beside you, your shoulders touching.',
              },
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'smiling',
                text: `"Brothers then," he says warmly. "United in purpose and spirit."`,
              },
              {
                kind: 'text',
                text: 'He clasps your shoulder, and you feel the warmth of his hand through the fabric.',
              },
              {
                kind: 'selectRelationshipPath',
                character: ziLiangName,
                path: 'sworn',
              },
              {
                kind: 'text',
                text: 'You stay at the shrine until the first stars show above the ridge, talking through which villages to visit next. The ink on your name dries dark against the stone.',
              },
            ],
          },
        ],
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"Come on." Zi Liang tucks the brush back into his belt and starts down the hill. "Three more villages before the season turns, and I want to rework the breathing exercises before we reach the next one."`,
      },
    ],
  },
  platonicProgressionEvent: {
    event: [
      {
        kind: 'location',
        location: liangTiaoVillageName,
      },
      {
        kind: 'text',
        text: "Zi Liang is kneeling at the front of the teaching hall with a circle of common folk sitting cross-legged around him. A farmer with soil still on his knees, a woman with a merchant's abacus tucked into her belt, a boy who cannot be older than fourteen. All of them are breathing in the same slow rhythm, eyes closed.",
      },
      {
        kind: 'speech',
        character: ziLiangName,
        text: `"You're just in time." He holds up a hand for you to wait. "Watch."`,
      },
      {
        kind: 'text',
        text: 'At his signal, the group shifts their breathing pattern. The air above the circle stirs, a faint heat haze, and you can feel qi moving through the room in slow, uneven pulses. Rough, unpracticed, but real. None of them seize. None of them fall.',
      },
      {
        kind: 'speech',
        character: genericFemaleCultivator.name,
        pose: 'startled',
        text: `"That was it? That was qi?" She looks at her own hands, turning them over. "I thought it would hurt."`,
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'stern',
        text: `"That's enough for today," Zi Liang tells the group. "Remember what I taught you about moderation. Small steps, taken carefully."`,
      },
      {
        kind: 'text',
        text: 'The group files out one by one, each dropping a single copper coin on the mat beside Zi Liang. The pile barely covers his palm.',
      },
      { kind: 'pose', character: ziLiangName, pose: 'thoughtful' },
      {
        kind: 'text',
        text: 'Zi Liang leads you up a hill path as the sun drops behind the ridge. The shrine at the top is a single stone wall under a wooden overhang, smoke curling from a stick of incense at its base. Hundreds of names cover the stone in neat columns, the oldest faded to grey.',
      },
      {
        kind: 'speech',
        character: ziLiangName,
        text: `"Every name here is someone who died trying to cultivate." His finger rests on a name near the center of the wall, the characters worn smooth. "This was my father."`,
      },
      {
        kind: 'choice',
        choices: [
          {
            text: `"Is this why you fight so hard to help others?"`,
            children: [
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'serious',
                text: `"He died in his second attempt at the qi condensation stage. No teacher, no technique manual. Just what he'd overheard from a passing disciple." Zi Liang pulls his hand back from the wall. "I had a teacher. That's the only difference between us."`,
              },
            ],
          },
          {
            text: `"He would be proud of what you've achieved"`,
            children: [
              {
                kind: 'speech',
                character: ziLiangName,
                pose: 'thoughtful',
                text: `Zi Liang is quiet for a long moment. "He never got past the first stage. But he used to sit with the neighbors' children and teach them breathing exercises he'd pieced together from scraps." He looks at the teaching hall below. "I just built a bigger room."`,
              },
            ],
          },
        ],
      },
      { kind: 'pose', character: ziLiangName, pose: 'offering' },
      {
        kind: 'text',
        text: 'He takes out a small brush and ink, offering them to you.',
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'offering',
        text: `"I've never asked anyone else this before." He holds the brush out toward you. "Would you add your name? Not as one who fell. As someone who swears to keep this wall from growing. A brother in purpose." He meets your eyes. "It would mean a lot. To them, and to me."`,
      },
      {
        kind: 'text',
        text: 'The brush is warm from his hand. The ink smells sharp and fresh against the old incense smoke.',
      },
      { kind: 'pose', character: ziLiangName, pose: 'serious' },
      {
        kind: 'text',
        text: 'You write your name with reverence and bow to the shrine. Zi Liang bows beside you, your shoulders touching.',
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"Sworn, then," he says. "United in purpose."`,
      },
      {
        kind: 'text',
        text: 'He clasps your shoulder, and you feel the warmth of his hand through the fabric.',
      },
      {
        kind: 'selectRelationshipPath',
        character: ziLiangName,
        path: 'sworn',
      },
      {
        kind: 'text',
        text: 'You stay at the shrine until the first stars show above the ridge, talking through which villages to visit next. The ink on your name dries dark against the stone.',
      },
      {
        kind: 'speech',
        character: ziLiangName,
        pose: 'smiling',
        text: `"Come on." Zi Liang tucks the brush back into his belt and starts down the hill. "Three more villages before the season turns, and I want to rework the breathing exercises before we reach the next one."`,
      },
    ],
  },
};
