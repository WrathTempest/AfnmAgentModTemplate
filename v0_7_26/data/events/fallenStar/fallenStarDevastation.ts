import { GameEvent, TriggeredEvent } from '../../../types';
import { genericMaleCultivator2 } from '../../characters/genericMaleCultivator2';
import { settlementNames, xiDianOutpostName } from '../../locations/locationNames';
import { fallenStarDevastation } from '../../quests/fallenStarDevastation/fallenStarDevastation';
import { xidianOutpostDestroyedFlag } from '../../quests/fallenStarDevastation/questFlags';

const fallenStarDevastationEvent: GameEvent = {
  location: '',
  steps: [
    {
      kind: 'text',
      text: 'As you travel along a familiar road, a dishevelled messenger staggers toward you, his clothes torn and face streaked with ash. His eyes widen with recognition as he spots you, and he breaks into an unsteady run.',
    },
    {
      kind: 'text',
      text: 'He clutches a sealed message tube bearing the mark of Xidian Outpost, though the seal appears hastily made and is smudged with what might be blood.',
    },
    {
      kind: 'speech',
      character: genericMaleCultivator2.name,
      pose: 'shouting',
      text: `"Cultivator! By all the heavens, I've been searching for you. I bear an urgent message from the Zi Liang at the Xidian Outpost. He... he said to find you specifically, that you would understand the gravity of what has happened."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Take the message',
          children: [
            {
              kind: 'text',
              text: 'You break the seal and unroll a parchment covered in hurried handwriting, some characters blurred by water damage, or perhaps tears. The message is brief but laden with urgency.',
            },
            {
              kind: 'text',
              text: '"{forename}, I need your help. Two nights ago, a star fell from the heavens directly upon Xidian Outpost. Half the settlement lies in ruins, and strange beasts pour from a tear in reality where the star struck. A few of us are left, trying to hold them back, but it isn\'t enough. If our friendship holds any meaning to you, I beg your assistance. Come quickly. — Zi Liang"',
            },
            {
              kind: 'speech',
              character: genericMaleCultivator2.name,
              pose: 'worried',
              text: `"The situation when I left was... dire. Cultivator Zi Liang stood with barely a handful of others against creatures I have no words to describe. Things that bent light around them, that seemed to exist in places they did not. I've delivered his message as promised. Now I must continue to the next settlement to warn them of what approaches, we need all the help we can muster."`,
            },
            {
              kind: 'text',
              text: 'The messenger bows shakily and continues on his way, casting fearful glances at the horizon as though expecting pursuit from something beyond mortal understanding.',
            },
            {
              kind: 'flag',
              flag: xidianOutpostDestroyedFlag,
              value: '1',
              global: true,
            },
            {
              kind: 'quest',
              quest: fallenStarDevastation.name,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: 'fallenStarDevastationStarted',
            },
          ],
        },
      ],
    },
  ],
};

export const fallenStarDevastationEventTrigger: TriggeredEvent = {
  event: fallenStarDevastationEvent,
  name: 'fallenStarDevastationEvent',
  trigger: 'breakthroughpillarCreationEarly > 0 && breakthroughpillarCreationEarly + 3 <= month',
  screens: ['location'],
  locations: settlementNames.filter((e) => e !== xiDianOutpostName),
};
