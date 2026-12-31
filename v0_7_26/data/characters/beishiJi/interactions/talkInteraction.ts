import { TalkCharacterInteraction } from '../../../../types/character';
import { beishiJiCloseFriendsFlag, beishiJiFriendsFlag, beishiJiName } from '../beishiJiFlags';

const talkInteractionBase: TalkCharacterInteraction = {
  condition: '1',
  event: [
    {
      kind: 'text',
      text: `You find ${beishiJiName} watching inspections from afar and thinking to herself.`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= pillarCreation',
          children: [
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'serious',
              text: `"Three of my contacts flagged your name this morning before I made it past the first checkpoint. You are not easy to miss these days. Good to see you in person, {forename}. What do you need?"`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'smiling',
              text: `"Good to see you {forename}, need something?"`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: '"No, never mind."',
          children: [
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'worried',
              text: `"Oh, thats too bad."`,
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: '"Nothing in particular, just wanted to pop in"',
          children: [
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'blushing',
              text: `"That's all? Actually... I suppose that <i>is</i> nice. I got back on my feet, but all I see now are these bastard noble son and daughters abusing their power. A brief break isn't so bad."`,
            },
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'thoughtful',
              text: `"I see high above me the noble vestiges of the great houses, formations protecting the cities, powerful figures putting down the tyrannical kingdoms that spring up from greed in far lands. Its both motivating and disheartening. They work tirelessly, but these <i>nobodies</i> share their prestige and power wrongly."`,
            },
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'serious',
              text: `"Greed is a truly dark and terrifying thing in this world {forename}... But thats why you're special. Despite being so powerful, a sect member, someone who can fly as they wish, you still helped me. I hope you never change {forename}."`,
            },
          ],
        },
      ],
    },
  ],
};

const talkInteractionFriends: TalkCharacterInteraction = {
  condition: `${beishiJiFriendsFlag} == 1`,
  event: [
    {
      kind: 'text',
      text: `You find ${beishiJiName} at a table with notes spread across it, a brush still wet beside her hand. She sets it aside when she sees you.`,
    },
    {
      kind: 'speech',
      character: beishiJiName,
      pose: 'smiling',
      text: `A smile breaks out on her face before she says, "Good timing, I needed a break from this. What brings you by?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: '"What did you mean, about getting back on your feet?"',
          children: [
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'thoughtful',
              text: `She leans back. "Ah... From back then? Do you really want to hear about it?"`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: '"If you want to tell me."',
                  children: [],
                },
              ],
            },
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'stern',
              text: `"I'll start from what started it all then, from that scum who scattered everything I built..."`,
            },
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'serious',
              text: `"That man, noble-backed, called himself a 'dealer'. His name was Li Fengwei, a name I'll never forget."`,
            },
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'thoughtful',
              text: `"Had you not helped me back then, perhaps I would've quietly left after he robbed me of everything. But unfortunately for him, I didn't."`,
            },
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'stern',
              text: `"As soon as he realized I didn't leave the capital, he panicked and spread some nasty rumors. That I was selling information to enemy houses, or that I was skimming some off the top of every job I took."`,
            },
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'serious',
              text: `"You know, I had spent years building something in the lower city. A real network. People who trusted me to complete their jobs, deliver on promises. That kind of trust takes everything to earn."`,
            },
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'weary',
              text: `"And yet my guild cut me loose the same afternoon. My network dead silent within a day. I was black listed from any job worth anything by sunset."`,
            },
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'weary',
              text: `"Years of work, gone in an afternoon. I ate what I could scrape together for a month before I started putting it back. Driven solely by the memory, no the determination, to not let down your kindness."`,
            },
            {
              kind: 'choice',
              choices: [
                {
                  text: '"What happened to Li Fengwei?"',
                  children: [
                    {
                      kind: 'speech',
                      character: beishiJiName,
                      pose: 'smiling',
                      text: `She puffs out her chest and smiles. "I filed his report myself, two years later. Last I heard, he's in a provincial holding cell."`,
                    },
                  ],
                },
                {
                  text: '"How did you rebuild?"',
                  children: [
                    {
                      kind: 'speech',
                      character: beishiJiName,
                      pose: 'serious',
                      text: `"Same way I built it the first time. One job at a time. Slower, but I knew better than to trust any noble and could now see which ones would smile while they worked against you."`,
                    },
                  ],
                },
              ],
            },
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'laughing',
              text: `She pauses and smirks a little. "This isn't quite the dream I had when younger, but this success is thanks to you. Its not much, but its <i>my</i> story."`,
            },
          ],
        },
        {
          text: '"Nothing, just stopping by."',
          children: [
            {
              kind: 'speech',
              character: beishiJiName,
              text: `"Fair enough. I'll take company over another hour with these reports."`,
            },
          ],
        },
      ],
    },
  ],
};

const talkInteractionCloseFriends: TalkCharacterInteraction = {
  condition: `${beishiJiCloseFriendsFlag} == 1`,
  event: [
    {
      kind: 'text',
      text: `${beishiJiName} is standing at the railing with her arms folded, watching the city below. She glances over as you approach clearly brightening up slighty, then turns back to the view.`,
    },
    {
      kind: 'speech',
      character: beishiJiName,
      pose: 'worried',
      text: `A calm silence draws out before a bit of gloom creeps back into her features. "You know, some days I look at all this and I'm not sure I know what I'm doing here."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: '"What do you mean?"',
          children: [],
        },
        {
          text: '"You always look like you know exactly what you\'re doing."',
          children: [
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'weary',
              text: `A self deprecating laugh slips out before she says. "I'm good at looking like I know what I'm doing."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: beishiJiName,
      pose: 'serious',
      text: `"There was... a woman I used to work with. Xue, was her name. When the guild threw me out, everyone else quickly made themselves scarce. She was still there, she didn't turn me away."`,
    },
    {
      kind: 'speech',
      character: beishiJiName,
      pose: 'worried',
      text: `"She helped me pack my things. Didn't say much, just quietly helped. Then she left for the outer settlements, and I haven't heard from her since."`,
    },
    {
      kind: 'speech',
      character: beishiJiName,
      pose: 'thoughtful',
      text: `"Some days I wonder if I'm doing this because it's right, or just because it's all I know how to do now."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: '"Does it have to be one or the other?"',
          children: [
            {
              kind: 'speech',
              character: beishiJiName,
              text: `She's quiet for a moment. "No. I suppose it doesn't."`,
            },
          ],
        },
        {
          text: '"Maybe the two became the same thing."',
          children: [
            {
              kind: 'speech',
              character: beishiJiName,
              pose: 'smiling',
              text: `"That's a kind way to put it." A pause, then: "I'll take it."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: beishiJiName,
      pose: 'thoughtful',
      text: `"I should find out where Xue ended up. I've been telling myself that for years."`,
    },
    {
      kind: 'speech',
      character: beishiJiName,
      pose: 'smiling',
      text: `"Anyway. I'm glad you're around, {forename}. You're one of the only people I can say that to."`,
    },
  ],
};

export const talkInteractions: TalkCharacterInteraction[] = [
  talkInteractionBase,
  talkInteractionFriends,
  talkInteractionCloseFriends,
];
