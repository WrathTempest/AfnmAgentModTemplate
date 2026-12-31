import { LocationEvent } from '../../types/location';
import { beishiJi } from '../characters/beishiJi/beishiJi';
import { shenHendaCityName } from '../locations/locationNames';
import { huoKeyIII, huoKeyIIIPlus } from '../mysticalRegion/keys/huoKey';
import { jinKeyIII, jinKeyIIIPlus } from '../mysticalRegion/keys/jinKey';
import { muKeyIII, muKeyIIIPlus } from '../mysticalRegion/keys/muKey';
import { shuiKeyIII, shuiKeyIIIPlus } from '../mysticalRegion/keys/shuiKey';
import { tuKeyIII, tuKeyIIIPlus } from '../mysticalRegion/keys/tuKey';
import { voidKeyIII } from '../mysticalRegion/keys/voidKey';
import { scammedWomanAssist, scammedWomanAssistMonth } from './encounterFlags';

export const luBinScamEncounter: LocationEvent = {
  event: [
    {
      kind: 'text',
      text: `As you are walking around the tomb you find a female cultivator sitting with their head in their knees, almost as if they had become a mortal beggar.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Ignore her.',
          children: [
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `Approach and question her.`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: beishiJi.name,
      pose: 'angry',
      text: `"Stay back! I don't want anything to do with you pompous nobles, I'm sick of it!"`,
    },
    {
      kind: 'text',
      text: `Startled, you come to a stop a few steps away from her.`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What's your problem? I was worried, and was going to help."`,
          children: [
            {
              kind: 'speech',
              character: beishiJi.name,
              pose: 'stern',
              text: `"My <i>problem</i> is you entitled 'Young {Masters/Mistresses}' doing whatever you like! I'm sick of being manipulated, today was the last straw. Just walk away. I don't have anything you want, and I won't play your game."`,
            },
          ],
        },
        {
          text: `"I'm sorry for scaring you, I was trying to help."`,
          children: [
            {
              kind: 'speech',
              character: beishiJi.name,
              pose: 'stern',
              text: `"I don't need your pity. Whatever you're trying here, I can see right through it. Just leave me be."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I think there's a misunderstanding..."`,
          children: [
            {
              kind: 'speech',
              character: beishiJi.name,
              pose: 'startled',
              text: `"Save it, I won't fall for your tric-" Finally, the woman looks up to get a good look at you. Confusion flashes in her eyes as she does so. "You- Wha-"`,
            },
          ],
        },
        {
          text: `"Your attitude does not lend much to your situation."`,
          children: [
            {
              kind: 'speech',
              character: beishiJi.name,
              pose: 'angry',
              text: `"Where do you get off, lecturing me as if you're any better?!" The woman whips her head up fully and her angry expression is slowly replaced by confusion.`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: beishiJi.name,
      pose: 'blushing',
      text: `"You're not a noble at all... I'm- I'm so sorry, I didn't realize. You're dressed beyond a free cultivator's means, so I just assumed..."`,
    },
    {
      kind: 'speech',
      character: beishiJi.name,
      pose: 'worried',
      text: `"You must be a member of one of the sects. I apologize again. I just lost everything, so I'm on edge."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What do you mean?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: beishiJi.name,
      pose: 'serious',
      text: `"I was tricked. I obtained good fortune and I achieved a level of cultivation that gave me the confidence to dive into a more dangerous Mystical Region. I was trying to pursue that goal, when I was approached by a lesser nobleman."`,
    },
    {
      kind: 'speech',
      character: beishiJi.name,
      pose: 'serious',
      text: `"He had heard of my successes and offered to part with a high quality Mu Key. At the time he was very quick and slick with his words, and he didn't give me time to question his actions, or even the key itself! I was very flustered, but he kept pushing, talking about how it was a rare and unheard of deal, and wouldn't leave me alone."`,
    },
    {
      kind: 'speech',
      character: beishiJi.name,
      pose: 'thoughtful',
      text: `"Admittedly, looking back it was foolish, but I broke under his pressure and just gave him the spirit stones so he'd leave me alone. It wasn't until he rapidly escaped that I quickly looked to see what I had just been given. Let alone a Mu key, he had disguised a typical void key! With this, I have no chance to recoup any of the losses, and I gave away a majority of my wealth as well."`,
    },
    {
      kind: 'speech',
      character: beishiJi.name,
      pose: 'worried',
      text: `"With the wealth I have now, even with the rewards from this ridiculous key, I have no chance to even start anew. I can't get new keys and I can't buy supplies to continue exploration. I don't know what I'm supposed to do..."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I can help with that."`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: beishiJi.name,
      pose: 'worried',
      text: `"No no! You don't have to. Just being able to speak my grievances has helped clear my mind plenty!"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `Give her a key.`,
          condition: {
            kind: 'item',
            item: muKeyIII,
            alternates: [
              huoKeyIII,
              jinKeyIII,
              shuiKeyIII,
              tuKeyIII,
              huoKeyIIIPlus,
              jinKeyIIIPlus,
              shuiKeyIIIPlus,
              tuKeyIIIPlus,
              muKeyIIIPlus,
            ],
            amount: 1,
          },
          children: [
            {
              kind: 'removeItem',
              item: { name: muKeyIII.name },
              alternates: [
                { name: huoKeyIII.name },
                { name: jinKeyIII.name },
                { name: shuiKeyIII.name },
                { name: tuKeyIII.name },
                { name: huoKeyIIIPlus.name },
                { name: jinKeyIIIPlus.name },
                { name: shuiKeyIIIPlus.name },
                { name: tuKeyIIIPlus.name },
                { name: muKeyIIIPlus.name },
              ],
              amount: '1',
            },
            {
              kind: 'speech',
              character: beishiJi.name,
              pose: 'startled',
              text: `"You'll give this to me for free? Please, just this is enough, I won't accept anything more. I'll use this to get myself back on my feet, thank you so much."`,
            },
            {
              kind: 'reputation',
              name: shenHendaCityName,
              amount: `1`,
            },
            {
              kind: 'flag',
              flag: scammedWomanAssist,
              global: true,
              value: '1',
            },
            {
              kind: 'flag',
              flag: scammedWomanAssistMonth,
              global: true,
              value: 'month',
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: 'beishiJiMet',
            },
            {
              kind: 'text',
              text: `The womanly hurredly bows before turning to leave.`,
            },
          ],
        },
        {
          text: `Pay out her loss.`,
          condition: {
            kind: 'money',
            amount: 45000,
          },
          children: [
            {
              kind: 'money',
              amount: `-45000`,
            },
            {
              kind: 'speech',
              character: beishiJi.name,
              pose: 'startled',
              text: `"I- I just, this sum is-" The woman has a shocked expression and is having trouble forming words. "I can't believe you'd part with this much on a chance meeting, and I even was so rude to you at first, I don't know what to say."`,
            },
            {
              kind: 'speech',
              character: beishiJi.name,
              pose: 'smiling',
              text: `"This is nothing short of saving my life, I will be sure to not be so foolish in the future. I thank you from the bottom of my heart, benefactor."`,
            },
            {
              kind: 'reputation',
              name: shenHendaCityName,
              amount: `2`,
            },
            {
              kind: 'flag',
              flag: scammedWomanAssist,
              global: true,
              value: '1',
            },
            {
              kind: 'flag',
              flag: scammedWomanAssistMonth,
              global: true,
              value: 'month',
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: 'beishiJiMet',
            },
            {
              kind: 'text',
              text: `The woman bows over and over while backing away, and you can see tears of relief forming in her eyes.`,
            },
          ],
        },
        {
          text: `"I see. Then I can only wish you luck."`,
          children: [
            {
              kind: 'speech',
              character: beishiJi.name,
              pose: 'smiling',
              text: `"I appreciate that. If nothing else, I can defend the local areas for some time to get started again. Thank you for listening to my ramblings again. I'll give you this junk key as thanks, even if it isn't much."`,
            },
            {
              kind: 'addItem',
              item: voidKeyIII,
              amount: `1`,
            },
            {
              kind: 'flag',
              flag: scammedWomanAssist,
              global: true,
              value: '1',
            },
            {
              kind: 'flag',
              flag: scammedWomanAssistMonth,
              global: true,
              value: 'month',
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: 'beishiJiMet',
            },
            {
              kind: 'text',
              text: `The woman walks a distance away before turning to look back at you, smiling bitterly and waving one final time.`,
            },
          ],
        },
      ],
    },
  ],
  rarity: 'resplendent',
  condition: `(${scammedWomanAssist} == 0)`,
  noCooldown: true,
  triggerChance: 1,
};
