import { LocationEvent } from '../../types/location';
import { beishiJi } from '../characters/beishiJi/beishiJi';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import { beishiJiReturnComplete, scammedWomanAssist } from './encounterFlags';
import { fiveColourKey } from '../mysticalRegion/keys/fiveColourKey';
import {
  chaoxiKeyIVCorrupt,
  gangtieKeyIVCorrupt,
  riZhuKeyIVCorrupt,
} from '../mysticalRegion/keys/corruptKey';

export const beishiJiReturnEncounter: LocationEvent = {
  rarity: 'resplendent',
  condition: `${scammedWomanAssist} == 1 && ${beishiJiReturnComplete} != 1`,
  event: [
    {
      kind: 'text',
      text: `A burst of qi catches your attention - ahead, a cultivator stands surrounded by three others in a tense stand-off. As you draw closer, you recognize the lone figure as Beishi Ji, the woman you aided many months ago. She stands differently now, more confident, but vastly outnumbered.`,
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'angry',
      text: `"You dare to accuse a noble of fraud? Who do you think you are, you insignificant-"`,
    },
    {
      kind: 'speech',
      character: beishiJi.name,
      pose: 'stern',
      text: `"I know exactly who I am," Beishi Ji cuts in, her voice steady. "And I know exactly what you are - the same scammer who tried to ruin me before." Her eyes flick to you as you approach. "And look who fate brings - my witness from that day."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Stand beside Beishi Ji',
          children: [
            {
              kind: 'text',
              text: `You move to stand beside her, and the three cultivators take a subconscious step back as they assess the new threat.`,
            },
            {
              kind: 'speech',
              character: beishiJi.name,
              pose: 'smiling',
              text: `"Perfect timing as always, friend. These 'nobles' have been running the same scam on far too many others. I've been tracking them, and now they're cornered."`,
            },
          ],
        },
        {
          text: 'Watch from a distance',
          children: [
            {
              kind: 'text',
              text: `You hold back, curious to see how Beishi Ji handles herself after all this time.`,
            },
            {
              kind: 'speech',
              character: beishiJi.name,
              pose: 'stern',
              text: `"Even if my friend chooses to watch, it changes nothing. I have evidence of your crimes, and the city guards are already on their way to this place. You have no escape."`,
            },
          ],
        },
        {
          text: 'Try to defuse the situation',
          children: [
            {
              kind: 'text',
              text: `You step between the groups, hands raised placatingly.`,
            },
            {
              kind: 'speech',
              character: beishiJi.name,
              pose: 'stern',
              text: `"No need for mediation, friend. This time, I'm not their victim - I'm their hunter."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: genericMaleCultivator.name,
      pose: 'angry',
      text: `The lead scammer's face twists with rage. "Enough of this! We'll silence you both!" He draws a talisman from his robes.`,
    },
    {
      kind: 'text',
      text: `You tense, preparing to strike back when you are stopped by Beishi Ji's hand on your arm. Turning to look at her, a confident smile sets you at ease. Then, with an explosion of practised motion, she strikes.`,
    },
    {
      kind: 'text',
      text: `Three strikes. That's all it takes to make the scammers collapse, their false bravado replaced with genuine fear.`,
    },
    {
      kind: 'speech',
      character: beishiJi.name,
      pose: 'smiling',
      text: `"You saw it, didn't you? That I could handle myself?" She smiles knowingly. "Your help before gave me the chance to grow stronger. This time, I wanted to show you the results."`,
    },
    {
      kind: 'text',
      text: `One of the fallen frauds attempts to crawl away, but Beishi Ji stops him with a sharp stomp on his back, before turning back to face you.`,
    },
    {
      kind: 'speech',
      character: beishiJi.name,
      pose: 'blushing',
      text: `"I never properly introduced myself before - I was too ashamed. I am Beishi Ji, and thanks to your help, I've found my true calling. Shen Henda itself has hired me to track down cultivation frauds. It seems fitting, doesn't it?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"You've come far since we last met."`,
          children: [
            {
              kind: 'speech',
              character: beishiJi.name,
              pose: 'smiling',
              text: `"Thanks to you. Sometimes the smallest kindness can change someone's entire fate. I won't forget that lesson - or the one who taught it to me."`,
            },
          ],
        },
        {
          text: `"Will you be alright continuing this work?"`,
          children: [
            {
              kind: 'speech',
              character: beishiJi.name,
              pose: 'serious',
              text: `"More than alright. Every scammer I catch is another cultivator saved from what I went through. And now I have the strength - and wisdom - to do it right."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: beishiJi.name,
      pose: 'offering',
      text: `"Oh, before I forget! I wanted to give you something. My work has been... lucrative. Stolen goods from the scammers, you see." She hands you a small pouch. "I hope this helps you as much as you helped me."`,
    },
    {
      kind: 'addMultipleItem',
      items: [
        {
          item: {
            name: fiveColourKey.name,
          },
          amount: '1',
        },
        {
          item: {
            name: riZhuKeyIVCorrupt.name,
          },
          amount: '1',
        },
        {
          item: {
            name: gangtieKeyIVCorrupt.name,
          },
          amount: '1',
        },
        {
          item: {
            name: chaoxiKeyIVCorrupt.name,
          },
          amount: '1',
        },
      ],
    },
    {
      kind: 'flag',
      flag: beishiJiReturnComplete,
      value: '1',
      global: true,
    },
    {
      kind: 'speech',
      character: beishiJi.name,
      pose: 'smiling',
      text: `"Now, I'd best go. There's always another scammer to catch, after all. See you around!"`,
    },
  ],
};
