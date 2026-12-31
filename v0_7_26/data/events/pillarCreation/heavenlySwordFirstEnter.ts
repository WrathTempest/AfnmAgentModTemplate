import { GameEvent, TriggeredEvent } from '../../../types';
import { maxRealmAffinity } from '../../../util/maxRealmAffinity';
import { yunHaotianName } from '../../characters/characterNames';
import { heavenlySwordDiscipleMale } from '../../characters/heavenlySword/heavenlySwordDiscipleMale';
import { heavenlySwordSectName } from '../../locations/locationNames';
import { celestialTurncoat } from '../../quests/heavenlySword/celestialTurncoat';
import { firstTimeEnterSwordSect, swordSectApproval } from '../../quests/questFlags';

export const heavenlySwordFirstEnterEvent: GameEvent = {
  location: heavenlySwordSectName,
  steps: [
    {
      kind: 'text',
      text: `The lengthy journey through the pass, the countless ridges and innumerable steps up the mountain, all of it lead you to the grand gates that stand before you. The illustrious Heavenly Sword Sect's gates loom far into the sky, grandeur befitting the hegemon of the Northern Expanse. As you are taking in the splendor before you, a voice calls out shattering your wonder.`,
    },
    {
      kind: 'speech',
      character: heavenlySwordDiscipleMale.name,
      pose: 'shouting',
      text: `"Halt! Who are you? There is no mention of visitors arriving in our records today, what is your purpose?"`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"I've come to pay respects to the rulers of the region."`,
          children: [],
        },
        {
          text: `"I was curious what another of the great sects was like."`,
          children: [],
        },
      ],
    },
    {
      kind: 'speech',
      character: heavenlySwordDiscipleMale.name,
      text: `"Hmm? A disciple of the Nine Mountain Sect? I don't recognize you, nor have we been alerted of an envoy arriving in advance. Unfortunately, we do not permit any but our own disciples and their guests from entering unannounced otherwise. You will have to leave."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"Understood."`,
          children: [],
        },
      ],
    },
    {
      kind: 'text',
      text: `You begin to turn to start your descent when a stifling pressure erupts from down the mountain. It rapidly approaches before suddenly vanishing as an elderly man appears in the air above you.`,
    },
    {
      kind: 'speech',
      character: yunHaotianName,
      pose: 'smiling',
      text: `"Oh, apologies young one, I was in a bit of a hurry and didn't imagine we'd have guests, sorry for the scare." He says as he chuckles.`,
    },
    {
      kind: 'conditional',
      branches: [
        {
          condition: `cloud > ${maxRealmAffinity['coreFormation']} || celestial > ${maxRealmAffinity['coreFormation']}`,
          children: [
            {
              kind: 'speech',
              character: yunHaotianName,
              pose: 'laughing',
              text: `"Hmm, wait a moment... You are a Nine Mountain disciple?" He says as he begins scrutinizing you closely before continuing. "It seems we were rather unlucky. Had we found you first, you would have been nurtured quite carefully. You have great affinity with us, come inside with me, it is disrespectful of me to keep talking with you outside my home" He says as he laughs.`,
            },
            {
              kind: 'speech',
              character: heavenlySwordDiscipleMale.name,
              text: `"But elder, the rules-"`,
            },
            {
              kind: 'speech',
              character: yunHaotianName,
              text: `"Rules can be bent. Are we to forsake etiquette for such a minor issue? Get back to your watch, this is my responsibility now."`,
            },
            {
              kind: 'flag',
              flag: swordSectApproval,
              value: '1',
              global: true,
            },
            {
              kind: 'flag',
              flag: firstTimeEnterSwordSect,
              value: '1',
              global: true,
            },
            {
              kind: 'speech',
              character: yunHaotianName,
              pose: 'smiling',
              text: `"I hope you don't take offense to his attitude, we pride ourselves on diligence and discipline. Your affinity with our practices has piqued my interest however, so I broke standards a bit."`,
            },
            {
              kind: 'speech',
              character: yunHaotianName,
              pose: 'laughing',
              text: `"I'd personally like to welcome anyone with your potential, but I can't break all the rules. At the very least you are welcome here henceforth. Furthermore, trading with our disciples in the markets, or reading through our library records is no problem. I can't allow you to read our cultivation techniques though, that's for disciples only." He says while laughing.`,
            },
            {
              kind: 'speech',
              character: yunHaotianName,
              pose: 'laughing',
              text: `"Perhaps if you make a name for yourself, some further allowances can be made. Regardless, Welcome to the Heavenly Sword Sect. If you need anything feel free to seek me out. I must go, I was in a bit of a rush earlier, so take care of yourself and excuse my quick exit. I hope to hear rumors of your exploits around here." He finishes with a laugh, before rushing off deeper into the sect.`,
            },
          ],
        },
        {
          condition: `1`,
          children: [
            {
              kind: 'setMultiCharacter',
              left: [yunHaotianName],
              right: [heavenlySwordDiscipleMale.name],
            },
            {
              kind: 'speech',
              character: yunHaotianName,
              text: `"A disciple from the Nine Mountains? To what do we owe the privilege?"`,
            },
            {
              kind: 'speech',
              character: heavenlySwordDiscipleMale.name,
              pose: 'bowing',
              text: `"Respected elder, {he/she} came for a mundane reason, so according to the rules, I turned {him/her} away."`,
            },
            {
              kind: 'speech',
              character: yunHaotianName,
              pose: 'thoughtful',
              text: `"Interesting. And what would a Nine Mountains disciple want with our poor little sect all the way out here..." He muses before saying. "It is not impossible for you to be granted entry. Here is a map. Around this location a disgusting turncoat ran off with a manual of ours. Retrieve it, and that will be enough for me to bend the rules for you."`,
            },
            {
              kind: 'speech',
              character: heavenlySwordDiscipleMale.name,
              text: `"But elder, what about-"`,
            },
            {
              kind: 'speech',
              character: yunHaotianName,
              text: `"Have I grown so old that I cannot handle things anymore? Do you lack faith in my judgement? Return to your post, I'll take responsibility."`,
            },
            {
              kind: 'setCharacter',
              character: yunHaotianName,
            },
            {
              kind: 'speech',
              character: yunHaotianName,
              pose: 'smiling',
              text: `"This is a minor matter for us, so we haven't bothered to retrieve it, but I still look forward to its return to its rightful home. Feel free to read through it if you find it as well, it doesn't matter to me. Do be careful though, these mountains claim many lives each year."`,
            },
            {
              kind: 'clearCharacter',
            },
            {
              kind: 'quest',
              quest: celestialTurncoat.name,
            },
            {
              kind: 'flag',
              flag: firstTimeEnterSwordSect,
              value: '1',
              global: true,
            },
            {
              kind: 'text',
              text: `Both the Heavenly Sword disciple and ${yunHaotianName} head within the gates, leaving you to your task.`,
            },
            {
              kind: 'changeScreen',
              screen: `map`,
            },
          ],
        },
      ],
    },
    {
      kind: 'analytics',
      type: 'progression',
      eventName: 'heavenlySwordFirstEntered',
    },
  ],
};

export const heavenlySwordFirstEnterEventTrigger: TriggeredEvent = {
  event: heavenlySwordFirstEnterEvent,
  name: 'heavenlySwordFirstEnterEvent',
  trigger: '1',
  screens: ['location'],
  locations: [heavenlySwordSectName],
};
