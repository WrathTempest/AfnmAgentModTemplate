import { SparCharacterInteraction } from '../../../../types/character';
import { getRelPathFlag } from '../../../../util/getRelPathFlag';
import { jiaohuaLinAidFlag, jiaohuaLinName } from '../jiaohuaLinFlags';

const devotedPath = `${getRelPathFlag(jiaohuaLinName, 'sub')} == 1`;
const defiantPath = `${getRelPathFlag(jiaohuaLinName, 'dom')} == 1`;
const swornPath = `${getRelPathFlag(jiaohuaLinName, 'sworn')} == 1`;

export const sparInteraction: SparCharacterInteraction = {
  condition: '1',
  introSteps: [
    {
      kind: 'conditional',
      branches: [
        {
          condition: devotedPath,
          children: [
            {
              kind: 'text',
              text: `Jiaohua is already standing when you approach, her arms folded, her weight shifted to one hip. Her eyes track you across the last ten paces.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'sensuous',
              text: `"I was wondering when you would come to me." She rolls her shoulders back once and settles into a low guard, one hand open, the other loose at her side. "Show me what you have been working on."`,
            },
          ],
        },
        {
          condition: defiantPath,
          children: [
            {
              kind: 'text',
              text: `Jiaohua looks up from the formation notes spread across her lap. Her gaze catches on yours, and the pen stills between her fingers.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'stern',
              text: `"Oh, come to test yourself? Good." She sets the notes aside and rises, brushing dust from her knees. "I have been sitting too long."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'text',
              text: `Jiaohua glances up from the diagram she has been annotating and reads your posture in a single look.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"Perfect timing. I have been adjusting the transition between my moonrise and sunrise stances, and I need a proper opponent to test it against." She caps her ink and stands. "Try not to make it too easy."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'text',
              text: `As you approach, Jiaohua turns and studies you for a moment, her chin lifting.`,
            },
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smug',
              text: `"Here to test yourself against the princess of House Lin? I could use the exercise." She steps clear of the desk and shakes out her wrists. "Show me what the Nine Mountains taught you."`,
            },
          ],
        },
      ],
    },
  ],
  victorySteps: [
    {
      kind: 'flag',
      flag: jiaohuaLinAidFlag,
      value: `${jiaohuaLinAidFlag} + 1`,
      global: true,
    },
    {
      kind: 'approval',
      character: jiaohuaLinName,
      amount: '1',
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: devotedPath,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'flushed',
              text: `Jiaohua presses two fingers to the bruise forming on her forearm and watches you with bright eyes. "Oh, that was good! You have gotten stronger since the last time. I am going to have to push you harder."`,
            },
          ],
        },
        {
          condition: defiantPath,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"Well fought." She rolls her shoulder where your last strike landed. "I have already spotted what you did wrong at the end. Next time I will not give you that opening."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"Oh, your middle forms were much better that time!" She straightens her collar. "The moonrise transition still needs work on my end. Thank you, {forename}."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"Well fought. You hit harder than most cultivators with a house backing them." She flexes her fingers, testing the joints. "I will remember that last technique of yours."`,
            },
          ],
        },
      ],
    },
  ],
  defeatSteps: [
    {
      kind: 'flag',
      flag: jiaohuaLinAidFlag,
      value: `${jiaohuaLinAidFlag} + 1`,
      global: true,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: devotedPath,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'offering',
              text: `Jiaohua extends her hand and pulls you to your feet, holding on a beat longer than necessary. "You will get there. I will make sure of it, {forename}."`,
            },
          ],
        },
        {
          condition: defiantPath,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'offering',
              text: `She offers you her hand and pulls you up. "That was close! You nearly had me on the sunrise transition. I want to run that sequence again sometime."`,
            },
          ],
        },
        {
          condition: swornPath,
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'thoughtful',
              text: `"Your opening was fantastic! But you lost the tempo in the middle sequence." She taps her own sternum where your best hit landed. "Sustain the pressure through the transitions and you will have me next time."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: jiaohuaLinName,
              pose: 'smiling',
              text: `"Well fought, {forename}!" She straightens her sleeve. "The celestial arts are not easy to face when you have not grown up with them. Keep at it. You are closer than you think."`,
            },
          ],
        },
      ],
    },
  ],
  cooldown: 3,
};
