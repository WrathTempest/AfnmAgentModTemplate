import { GameEvent, TriggeredEvent } from '../../../types';
import { flag } from '../../../util/flag';
import { traderIV } from '../../characters/traders/traderIV';
import { knowledgeOfThePeople } from '../../destinies/knowledgeOfThePeople';
import { jiaoRestStopName } from '../../locations/locationNames';

const jiaoRestStopExaltedEvent: GameEvent = {
  location: jiaoRestStopName,
  steps: [
    {
      kind: 'text',
      text: `As you enter the rest stop you find you've arrived just after a massive caravan has arrived. The excitement is palpable and many cultivators are perusing the wares brought in with merchants lining the streets.`,
    },
    {
      kind: 'text',
      text: `The further you walk, the more you notice people turning with looks of shock and excitement at your passing before you are stopped by a wealthy looking man.`,
    },
    {
      kind: 'speech',
      character: traderIV.name,
      text: `"Young {man/woman}, would you perhaps be {Sir/Ma'am} {forename}?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I am."`,
          children: [
            {
              kind: 'speech',
              character: traderIV.name,
              pose: 'smiling',
              text: `"I thought so! One of the local requests was sponsored by me after those damned beasts wiped out a quarter of my caravans. I only got a glimpse of you when I received word that the request was completed, so I thought I recognized you!"`,
            },
          ],
        },
        {
          text: `"Who's asking?"`,
          children: [
            {
              kind: 'speech',
              character: traderIV.name,
              pose: 'smiling',
              text: `"I understand the healthy skepticism, but you need not fear. I recognize you from a request I had posted that you completed in the past."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: traderIV.name,
      text: `"Actually, part of the reason we all can even gather in an event like this, is because of you! The travel along the roads is getting increasingly dangerous, and the typical guards don't cut it for the swarms we are starting to see. But thanks to your contributions to the area, we are able to travel as we did before, with little to no hiccups."`,
    },
    {
      kind: 'speech',
      character: traderIV.name,
      pose: 'smiling',
      text: `"It's actually a wonderful coincidence you showed up now as well. All of us have been collecting more profits than our margins allowed as our expected losses have continued to stay low, and we all agree that we can attribute much of that to you. So we decided to gather much of our knowledge and share it with you."`,
    },
    {
      kind: 'speech',
      character: traderIV.name,
      pose: 'pointing',
      text: `"Come, come. I'll introduce you to some other prominent figures, and they can explain what they've been saving to share with you, and properly give their thanks."`,
    },
    {
      kind: 'text',
      text: `As you are borderline pulled to and fro by this old man, you're introduced to many people. Large scale caravan owners, huge enterprise shop owners, short distance delivery service runners, and even small merchant stall owners throughout the bustling rest stop. Varying backgrounds, but all collectively treat you the same. As a hero. As a savior. As a protector. As a guardian of the people.`,
    },
    {
      kind: 'text',
      text: `Everyone imparts their deepest secrets, the greatest gift they can give. Their trade, their knowledge, and their experience. All sorts of information, secret tips, closely guarded tactics, haggling techniques, all imparted unto you by these people. They hope it helps you in the future, in any way it may. You feel the heartfelt thanks from each person, and the knowledge you've gained is something you'll not only be able to treasure, but use smartly forever.`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `${flag(knowledgeOfThePeople.name)} == 0`,
          children: [
            {
              kind: 'destiny',
              destiny: knowledgeOfThePeople.name,
            },
          ],
        },
      ],
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'jiaoRestStopExaltedEvent',
    },
    {
      kind: 'speech',
      character: traderIV.name,
      pose: 'bowing',
      text: `"It is my greatest honor to have met such a person as yourself {forename}. I hope what we've given you today will be of great assistance to you, and we all cannot thank you enough for the assistance you've brought us."`,
    },
    {
      kind: 'text',
      text: `Nodding and departing with his words, you are once again touched when the local people all wave or bow to you as you pass by.`,
    },
  ],
};

export const jiaoRestStopExaltedTrigger: TriggeredEvent = {
  event: jiaoRestStopExaltedEvent,
  name: 'jiaoRestStopExaltedTrigger',
  trigger: `${flag(jiaoRestStopName)} >= 25`,
  locations: [jiaoRestStopName],
  screens: ['location'],
};
