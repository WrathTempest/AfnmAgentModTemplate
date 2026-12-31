import { GameEvent, TriggeredEvent } from '../../types/event';
import { tidaoFeng } from '../characters/tidaoFeng/tidaoFeng';
import { zuangFu } from '../characters/zuangFu';
import { lingyuMoor, moorUnlocked } from '../locations/bodyForging/lingyuMoor';
import { liangTiaoVillageName } from '../locations/locationNames';
import { returningHomeComplete } from '../quests/questFlags';
import { skypiercerQuest } from '../quests/skypiercerQuest';

const liangTiaoVillageReturn: GameEvent = {
  location: liangTiaoVillageName,
  steps: [
    {
      kind: 'text',
      text: 'Smoke rises over the familiar houses of Liang Tiao, curling through the sky. Shouts of people in panic fill the air, and a steady stream of people rushes to one of the two rivers with buckets, only to rush with them back out of sight.',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Organise the firefighting efforts',
          condition: {
            kind: 'socialStatistic',
            stat: 'charisma',
            amount: 200,
          },
          children: [
            {
              kind: 'text',
              text: 'With a few loud shouts and gestures of your arms, you organise the panicked rabble into a bucket chain, quickly ferrying water from the rivers to the burning houses. The better coordination has the fires handled in minutes, reducing the blaze to mere sputtering embers.',
            },
          ],
        },
        {
          text: 'Join the firefighting efforts',
          children: [
            {
              kind: 'text',
              text: 'Seizing two of the largest buckets you can find, you join the fray, carrying over twice the water the rest of the people milling about can manage. You dump the water over the blazing flames, dulling them for a moment. Bucket after bucket, the fire recedes, until it is nothing more than sputtering embers.',
            },
          ],
        },
        {
          text: 'Stand back and wait',
          children: [
            {
              kind: 'text',
              text: 'The disorganised dash to bring water to the fires is far too messy for you to sully yourself with it, so you sit back to wait it out. The villagers haul bucket after bucket from the river, but by the time they bring the flames under control, half a dozen homes have burned down to sputtering embers.',
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: zuangFu.name,
      pose: 'startled',
      text: `"{forename}, is that you?" Zuang Fu approaches you through the people carrying empty buckets back to the river.`,
    },
    {
      kind: 'speech',
      character: zuangFu.name,
      pose: 'worried',
      text: `"The night of the festival, that light over the river... The noise woke the whole village! We found scorched ground and damaged houses, but no sign of you. We all thought you were dead! Where have you been? Are you hurt?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I'm alright. I received some good fortune when ${tidaoFeng.name} took me to the Nine Mountain Sect."`,
          children: [
            {
              kind: 'speech',
              character: zuangFu.name,
              pose: 'laughing',
              text: `"Good fortune indeed." He said, letting out a rumbling laugh. "I can't wait to hear the details of that! She could at least have told us you were alive!"`,
            },
          ],
        },
        {
          text: `"I'm alright, but I was stolen away. ${tidaoFeng.name} took me to the Nine Mountain Sect and said I owed her a favour."`,
          children: [
            {
              kind: 'speech',
              character: zuangFu.name,
              pose: 'startled',
              text: `"Stolen away? My, you really must have quite the story to tell. She could at least have told us you were alive!"`,
            },
          ],
        },
      ],
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm >= bodyForging',
          children: [
            {
              kind: 'speech',
              character: zuangFu.name,
              pose: 'startled',
              text: `"My, you look amazing, is that..." Zuang Fu catches your arm. "You've broken through! I... I... I don't even know what to say!"`,
            },
          ],
        },
      ],
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I'll tell you about it later. What happened here?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: zuangFu.name,
      pose: 'worried',
      text: `"A Houlu came down from the plateau and attacked us this morning. I activated Skypiercer, but merely managed to drive it off, leaving the artefact buried in its side. I fear if left alone, it will recuperate and then return to finish us off."`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: 'realm < bodyForging',
          children: [
            {
              kind: 'speech',
              character: zuangFu.name,
              pose: 'worried',
              text: `"I... uh... hesitate to ask this, but you were always stronger than most of us, and we need that right now."`,
            },
          ],
        },
        {
          condition: '1',
          children: [
            {
              kind: 'speech',
              character: zuangFu.name,
              pose: 'worried',
              text: `"I... uh... hesitate to ask this, but I can feel the power radiating from you, and we need that right now."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: zuangFu.name,
      pose: 'bowing',
      text: `"Would you save our village, our home, and go hunt the beast down? It ran off towards the plateau, so it probably has a nest somewhere around the foot of the cliffs."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Not for free I won't"`,
          children: [
            {
              kind: 'speech',
              character: zuangFu.name,
              pose: 'worried',
              text: `"I don't know what I can offer you, we don't have much. Our most valuable item is Skypiercer, as you well know. It is yours, if you kill the beast, will that be payment enough?"`,
            },
          ],
        },
        {
          text: `"Of course I'll help"`,
          children: [
            {
              kind: 'speech',
              character: zuangFu.name,
              pose: 'bowing',
              text: `"Oh thank you {forename}, thank you so much. Once you slay the beast, feel free to take Skypiercer. I'd be glad to see it in your hands, rather than buried in that creature."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'quest',
      quest: skypiercerQuest.name,
    },
    {
      kind: 'speech',
      character: zuangFu.name,
      text: `"You'll have to find your way though Lingyu Moor to get to the plateau."`,
    },
    {
      kind: 'unlockLocation',
      location: lingyuMoor.name,
    },
    {
      kind: 'flag',
      flag: moorUnlocked,
      value: '1',
      global: true,
    },
    {
      kind: 'flag',
      flag: returningHomeComplete,
      value: '1',
      global: true,
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'liangTiaoVillageReturn',
    },
    {
      kind: 'speech',
      character: zuangFu.name,
      pose: 'smiling',
      text: `"Good luck {forename}, and welcome back."`,
    },
  ],
};

export const liangTiaoVillageReturnTrigger: TriggeredEvent = {
  event: liangTiaoVillageReturn,
  name: 'liangTiaoVillageReturn',
  trigger: '1',
  screens: ['location'],
  locations: [liangTiaoVillageName],
};
