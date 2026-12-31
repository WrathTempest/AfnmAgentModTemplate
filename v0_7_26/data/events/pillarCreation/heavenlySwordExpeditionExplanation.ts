import { GameEvent, TriggeredEvent } from '../../../types';
import { yunHaotianName } from '../../characters/characterNames';
import { heavenlySwordDiscipleFemale2 } from '../../characters/heavenlySword/heavenlySwordDiscipleFemale2';
import { heavenlySwordDiscipleFemale3 } from '../../characters/heavenlySword/heavenlySwordDiscipleFemale3';
import { heavenlySwordDiscipleMale2 } from '../../characters/heavenlySword/heavenlySwordDiscipleMale2';
import { heavenlySwordDiscipleMale4 } from '../../characters/heavenlySword/heavenlySwordDiscipleMale4';
import { heavenlySwordSectName } from '../../locations/locationNames';
import { swordSectApproval } from '../../quests/questFlags';

export const heavenlySwordExpeditionExplainedEvent: GameEvent = {
  location: heavenlySwordSectName,
  steps: [
    {
      kind: 'text',
      text: `As you are walking around the illustrious Heavenly Sword, you find a hubbub of disciples crowding around an ornate board. Reminiscent of the request boards in every town, but this one is made from marble and jade.`,
    },
    {
      kind: 'text',
      text: `The commotion is intense and the disciples are constantly crying out as if vying for attention.`,
    },
    {
      kind: 'speech',
      character: heavenlySwordDiscipleFemale2.name,
      text: `"Senior brother, pick me! My standard team is out of commission, so I need to urgently join someone, I can hold my own!"`,
    },
    {
      kind: 'speech',
      character: heavenlySwordDiscipleMale2.name,
      text: `"Beautiful apprentice sister, why not have me on your team? I can easily bring you through no problem, doesn't that sound nice?"`,
    },
    {
      kind: 'speech',
      character: heavenlySwordDiscipleFemale3.name,
      pose: 'stern',
      text: `"I'm accepting only the best, you must be at least Late stage Pillar Creation to join my party, we accept no slackers."`,
    },
    {
      kind: 'speech',
      character: heavenlySwordDiscipleMale4.name,
      pose: 'laughing',
      text: `"Haha, I've accepted a request from the elders so I will host parties for new disciples every week. Those who have yet to experience an expedition, come forward to sign up!"`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: `With how hectic everything is, you can vaguely tell that the disciples are arranging groups for something, but what exactly, you have no clue. Each person you try to question brushes you off to rush through the crowd, as if there time is running out.`,
    },
    {
      kind: 'speech',
      character: yunHaotianName,
      pose: 'smiling',
      text: `"Quite hectic, isn't it?" He says suddenly beside you, with a chuckle.`,
    },
    {
      kind: 'text',
      text: `At some point unknown to you, Elder Haotian appeared beside you and was likewise taking in the scene.`,
    },
    {
      kind: 'speech',
      character: yunHaotianName,
      pose: 'laughing',
      text: `"I'm sure you're wondering what this is all about? You know, I've visited the Nine Mountain Sect, and while they have that treasure trove of a mine under their feet, they have nothing like this!" He says while laughing.`,
    },
    {
      kind: 'speech',
      character: yunHaotianName,
      pose: 'smiling',
      text: `"You can consider this a form of training, as well as our 'treasure trove'. What these disciples are clamboring for are slots in a party that will attempt to enter a chaotic space we control here."`,
    },
    {
      kind: 'speech',
      character: yunHaotianName,
      text: `"Riches can be found inside, as well as formidible foes. Small problem however, is that the unstable space prevents storing new items in your rings. Plus, the aforementioned entities within are quite fierce. Luckily, over the past few centuries we managed to devise a way to prevent the loss of life within."`,
    },
    {
      kind: 'speech',
      character: yunHaotianName,
      pose: 'thoughtful',
      text: `"So, these disciples form parties because once you enter you cannot leave conventionally without locating an exit passage. And that life saving measure I mentioned? It can only save your life, nothing else. We have yet to develop it to the point that it can bring that region's items out with you, so the only way to profit is to survive."`,
    },
    {
      kind: 'speech',
      character: yunHaotianName,
      text: `"With the danger being nominal at best now, its become an excellent training ground for the disciples, and we also take none of the items found within by force, so the incentive to enter is quite high. Of course, they can offer their findings up for favour if its useless to them as well. Speaking of, if you intend to participate, we sadly can't accomodate you in that way, so you'll have to liquidate your findings some other way. Apologies."`,
    },
    {
      kind: 'speech',
      character: yunHaotianName,
      pose: 'smiling',
      text: `"Why don't you give it a go? Head up there and join a party, or you can even create your own if you'd like. You'll have to split the earnings in a team of course, but its more likely to succeed than entering alone."`,
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'heavenlySwordExpeditionsExplained',
    },
  ],
};

export const heavenlySwordExpeditionExplainedTrigger: TriggeredEvent = {
  event: heavenlySwordExpeditionExplainedEvent,
  name: 'heavenlySwordExpeditionExplainedEvent',
  trigger: `${swordSectApproval} == 1`,
  screens: ['location'],
  locations: [heavenlySwordSectName],
};
