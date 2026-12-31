import { ChallengeCharacterInteraction } from '../../../../types/character';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { aeiMaAidFlag, aeiMaName } from '../aeiMaFlags';

const loversPath = `${getRelPathFlag(aeiMaName, 'lovers')} == 1`;
const swornPath = `${getRelPathFlag(aeiMaName, 'sworn')} == 1`;

export const aeiMaChallengeInteraction: ChallengeCharacterInteraction = {
  introSteps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'text',
              text: `You find ${aeiMaName} deep in focused meditation, slowly moving through a flowing series of poses, qi surging around her as she does. At your approach, she pauses and opens her eyes, and her expression shifts into something sharp and warm.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'sensuous',
              text: `"There you are." She catches your sleeve and tugs you closer. "I've been itching for a real fight. You and me, the nastiest thing out there. What do you say?"`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'text',
              text: `You find ${aeiMaName} deep in focused meditation, slowly moving through a flowing series of poses, qi surging around her as she does. At your approach, she pauses and opens her eyes, recognition settling into a grin.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'smiling',
              text: `"Perfect timing, {brother/sister}. I've been scouting a target worthy of us. Ready to show it what we're made of?"`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: `You find ${aeiMaName} deep in focused meditation, slowly moving through a flowing series of poses, qi surging around her as she does. At your approach, she pauses and opens her eyes, and flashes you a smile.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'smiling',
              text: `"I sense a bit of eagerness in you, fancy taking on the toughest foe around here?"`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Maybe another time"`,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'shrugging',
              text: `"Suit yourself."`,
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `"Let's do it"`,
          children: [],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'smiling',
              text: `"That's what I like to hear." She bumps her shoulder into yours hard enough to make you stagger. "Let's go tear it apart."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              text: `"Now that's the spirit, {brother/sister}. Side by side, nothing can stop us."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              text: `"Excellent! It isn't going to stand a chance!"`,
            },
          ],
        },
      ],
    },
  ],
  victorySteps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'text',
              text: `The creature crashes to the ground and stays down. Aei Ma lets out a wild laugh, flushed and breathing hard, and throws her arm around your shoulders.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'flushed',
              text: `"You absolute menace." She squeezes the back of your neck, still grinning. "I could watch you fight all day."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'text',
              text: `The creature collapses under your combined assault. Aei Ma drives her fist into the air, qi still flickering along her knuckles.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'laughing',
              text: `"That's how it's done, {brother/sister}! Nothing stands a chance against the two of us."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: 'When it finally falls before you, Aei Ma lets out a shout of adulation.',
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'smiling',
              text: `"That's how its done! {forename}, you were brilliant."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'flag',
      flag: aeiMaAidFlag,
      value: `${aeiMaAidFlag} + 1`,
      global: true,
    },
    {
      kind: 'approval',
      character: aeiMaName,
      amount: '1',
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'smiling',
              text: `"We're doing that again. Soon." She pulls you by the wrist as you head back, not letting go.`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              text: `"Mark my words, {brother/sister}, we'll find something even tougher next time. I want to see how far we can push."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              text: `"We will definitely need to do this again."`,
            },
          ],
        },
      ],
    },
  ],
  defeatSteps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: loversPath,
          children: [
            {
              kind: 'text',
              text: `The creature's blow sends you sprawling. Aei Ma is there in an instant, hauling you up by the front of your robes and dragging you clear before the thing can finish you off.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'worried',
              text: `"Don't you dare scare me like that again." Her grip on your collar tightens, knuckles white. "Next time, you stay behind me until I say otherwise."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'text',
              text: `You hit the ground hard. Aei Ma plants herself between you and the creature, driving it back with a flurry of strikes until it retreats.`,
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'serious',
              text: `"On your feet, {brother/sister}. That thing got lucky, nothing more." She offers you a hand, jaw set. "We'll come back stronger and finish what we started."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: "You fall beneath the creature's assault, only barely being saved by Aei Ma fending it off and dragging you to safety.",
            },
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'stern',
              text: `"Damn it, {forename}, that was a close one. You need to be more careful." Aei Ma says with a glare. "Next time, let's not mess up, agreed?"`,
            },
          ],
        },
      ],
    },
  ],
  condition: '1',
};
