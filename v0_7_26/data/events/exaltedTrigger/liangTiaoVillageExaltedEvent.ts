import { GameEvent, TriggeredEvent } from '../../../types';
import { flag } from '../../../util/flag';
import { zuangFu } from '../../characters/zuangFu';
import { liangTiaoVillageName } from '../../locations/locationNames';
import { unsettledPlateau } from '../../quests/exaltedQuests/unsettledPlateau';

const liangTiaoVillageExaltedEvent: GameEvent = {
  location: liangTiaoVillageName,
  steps: [
    {
      kind: 'text',
      text: `Your arrival causes a scene, as some of your old neighbors brighten up and wave as you pass by. There's a minor gloomful feeling, but you can tell the villagers are doing their best to maintain a positive feeling.`,
    },
    {
      kind: 'text',
      text: `You make your way to the village chief, hoping to get some answers about the situation.`,
    },
    {
      kind: 'speech',
      character: zuangFu.name,
      pose: 'smiling',
      text: `"Ah {forename}, it's always a pleasure to see how the village brightens when you return. What can I do for you?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What's going on around here, something feels off."`,
          children: [],
        },
        {
          text: `"Has something happened?"`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: zuangFu.name,
      pose: 'worried',
      text: `"Hmm. It seems the villagers aren't great actors. I can't blame them, but I didn't want to drag you into this. We already receive so much from you, it felt like we were extorting you just because you used to live here."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"It's no problem ${zuangFu.name}, I help because I want to."`,
          children: [
            {
              kind: 'speech',
              character: zuangFu.name,
              pose: 'bowing',
              text: `"Your kindness knows no bounds {forename}, I can't thank you enough."`,
            },
          ],
        },
        {
          text: `"Its no lie that there is little to gain here."`,
          children: [
            {
              kind: 'speech',
              character: zuangFu.name,
              pose: 'bowing',
              text: `"And yet you still assist us. We can't help you, but you still shield us from a part of the darkness of this world. For that, we can't thank you enough {forename}."`,
            },
          ],
        },
      ],
    },
    {
      kind: 'speech',
      character: zuangFu.name,
      pose: 'smiling',
      text: `"The reality here isn't so bleak, we're just weary. We've sent word to the sect numerous times now, and they keep ignoring us, telling us that 'the plateau cliffs are your greatest protection, you're in no danger.' I understand that we are just one of the various villages near the sect, and one of the poorest too, but many of the villagers are getting anxious."`,
    },
    {
      kind: 'speech',
      character: zuangFu.name,
      pose: 'worried',
      text: `"Even a number of our scavengers and hunters have made reports of a much lower population of harmless beasts, so much that food supplies are also starting to thin, but that's beside the point. Their reports also detailed a strong smell of blood coming from the plateau, but didn't dare get closer."`,
    },
    {
      kind: 'speech',
      character: zuangFu.name,
      pose: 'examining',
      text: `"But despite these reports, we continue to get vague assurances, so of course I can't help but feel apprehensive. I'm powerless and can't be sure, but I'm certain something is brewing in the plateau and worry a tremendous disaster is coming our way."`,
    },
    {
      kind: 'speech',
      character: zuangFu.name,
      pose: 'bowing',
      text: `"I know you've already done so much, but can we beseech you for this? It would really help the anxious villagers that someone they know and trust is looking into it."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I'd be happy to."`,
          children: [],
        },
        {
          text: `"I'll take a look, but won't make any promises."`,
          children: [],
        },
      ],
    },
    {
      kind: 'quest',
      quest: unsettledPlateau.name,
    },
    {
      kind: 'speech',
      character: zuangFu.name,
      pose: 'bowing',
      text: `"Thank you... thank you so much. We are blessed to have you as one of us {forename}."`,
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'liangTiaoVillageExaltedEvent',
    },
    {
      kind: 'speech',
      character: zuangFu.name,
      pose: 'smiling',
      text: `"I'll let everyone know you're on the case. Take care of yourself {forename}."`,
    },
  ],
};

export const liangTiaoVillageExaltedTrigger: TriggeredEvent = {
  event: liangTiaoVillageExaltedEvent,
  name: 'liangTiaoVillageExaltedTrigger',
  trigger: `${flag(liangTiaoVillageName)} >= 25`,
  locations: [liangTiaoVillageName],
  screens: ['location'],
};
