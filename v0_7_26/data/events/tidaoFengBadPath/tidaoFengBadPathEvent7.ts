import { GameEvent, TriggeredEvent } from '../../../types/event';
import { tidaoFengName } from '../../characters/characterNames';
import { firstElderName } from '../../characters/firstElder';
import { nineMountainSectName } from '../../locations/locationNames';
import {
  tidaoFengBadPath,
  tidaoFengBadPathMonth,
  tidaoFengFinalQuestAvailable,
} from '../../quests/questFlags';
import { tidaoFengFinalConfrontationQuest } from '../../quests/tidaoFengFinalConfrontation';

const tidaoFengBadPathEvent7: GameEvent = {
  location: '',
  steps: [
    {
      kind: 'text',
      text: 'Raised voices echo from the Elder Council Chamber. As you pass by, the heated argument within becomes impossible to ignore.',
    },
    {
      kind: 'flag',
      flag: tidaoFengBadPathMonth,
      value: 'month',
      global: true,
    },
    {
      kind: 'setMultiCharacter',
      left: [firstElderName],
      right: [tidaoFengName],
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'angry',
      text: `"Enough! The missing disciples, the corrupted qi, the forbidden formations, we know it's you, Tidao Feng!"`,
    },
    {
      kind: 'text',
      text: 'A cold laugh rings out, but the voice that answers is barely recognizable as the Fifth Elder you once knew.',
    },
    {
      kind: 'speech',
      character: tidaoFengName,
      pose: 'smug',
      text: `"Missing? They served a higher purpose. Their essence feeds something far greater than your petty mortal concerns."`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'stern',
      text: `"You've fallen to demonic cultivation! By the authority of this council, I strip you of your title and banish you from the Nine Mountain Sect!"`,
    },
    {
      kind: 'text',
      text: 'The temperature drops noticeably as malevolent qi floods the corridor.',
    },
    {
      kind: 'speech',
      character: tidaoFengName,
      pose: 'smug',
      text: `"Banish me? Foolish old rat. I go willingly. When next we meet, I'll have transcended beyond your comprehension."`,
    },
    {
      kind: 'clearCharacter',
    },
    {
      kind: 'text',
      text: 'A tremendous crash shakes the building, followed by eerie silence. When you peer around the corner, the chamber windows are shattered outward, dark petals swirling in the wind.',
    },
    {
      kind: 'text',
      text: 'The First Elder emerges, his face grave with worry and something approaching fear.',
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'sad',
      text: `"She's beyond saving now. May the heavens forgive us for what she's become... and what she may yet do."`,
    },
    {
      kind: 'text',
      text: 'He turns to you, his eyes widening.',
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'serious',
      text: `"Disciple. Just who I wished to see." He says, shuffling over towards you. "I fear... I am no fighter, her strength is beyond me. But you are something else. Strong, capable. A true honour to our sect. And one of the only ones who might still stand against her."`,
    },
    {
      kind: 'speech',
      character: firstElderName,
      pose: 'sad',
      text: `"Please, I ask this of you. Put an end to Tidao Feng before her corruption dishonours her memory any further. She has retreated to her residence on fifth mountain."`,
    },
    {
      kind: 'flag',
      flag: tidaoFengFinalQuestAvailable,
      value: '1',
      global: true,
    },
    {
      kind: 'updateCharacterDefinition',
      character: tidaoFengName,
    },
    {
      kind: 'quest',
      quest: tidaoFengFinalConfrontationQuest.name,
    },
  ],
};

export const tidaoFengBadPathEvent7Trigger: TriggeredEvent = {
  event: tidaoFengBadPathEvent7,
  name: 'tidaoFengBadPathEvent7',
  trigger: `${tidaoFengBadPath} == 1 && (month - ${tidaoFengBadPathMonth}) > 6`,
  screens: ['location'],
  locations: [nineMountainSectName],
};
