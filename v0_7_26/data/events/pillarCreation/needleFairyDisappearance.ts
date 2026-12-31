import { GameEvent, TriggeredEvent } from '../../../types';
import { needleFairy } from '../../characters/needleFairy';
import { innerFemaleSectDiscipleActor } from '../../sect/sectEventDiscipleActors';
import { settlementNames } from '../../locations/locationNames';
import { needleFairysDisappearance } from '../../quests/needleFairysDisappearance/needleFairysDisappearance';
import { needleFairyDisappearedFlag } from '../../quests/needleFairysDisappearance/questFlags';

const needleFairyDisappearanceEvent: GameEvent = {
  location: '',
  steps: [
    {
      kind: 'text',
      text: 'The quiet afternoon air is broken by a shout. Turning, you see a dishevelled figure sprinting toward you. Her Nine Mountains Sect robes, usually meticulously maintained, are torn at the hem and stained with something that looks disturbingly like blood. Her eyes lock onto yours with desperate intensity.',
    },
    {
      kind: 'speech',
      character: innerFemaleSectDiscipleActor,
      pose: 'weary',
      text: `"Senior! Merciful heavens, I've found you at last!" Her voice cracks with exhaustion, her hands trembling as she steadies herself against a nearby stall. "I've searched three settlements since dawn. The Elders... they insisted it must be you who hears this first."`,
    },
    {
      kind: 'choice',
      choices: [
        {
          text: `"What is it?"`,
          children: [
            {
              kind: 'speech',
              character: innerFemaleSectDiscipleActor,
              pose: 'afraid',
              text: `"It's Elder Needle Fairy..." She lowers her voice, glancing nervously at curious onlookers. "She's vanished. Three nights ago, a surge of qi shook the entire Second Mountain. When it subsided..." The disciple's eyes widen with haunted recollection. "Her creations, they've changed. They hunt in packs now, their stitches writhing with a life of their own. Two disciples who ventured too close won't ever cultivate again."`,
            },
            {
              kind: 'speech',
              character: innerFemaleSectDiscipleActor,
              pose: 'weary',
              text: `"We breached her lower sanctum at great cost." She pulls back her sleeve, revealing a jagged wound that pulses with unnatural purple light. "The workshop looked like... like reality itself had been torn apart and hastily stitched back together. Cultivation instruments melted into impossible shapes. Scrolls with writing that changes when you look away. And the air..." she shudders visibly, "The air feels wrong, like it's watching us."`,
            },
            {
              kind: 'text',
              text: "With reverent care, she withdraws a small token from within her robes. It's an exquisite piece of embroidery depicting Second Mountain, but as you look closer, the threads seem to shift and move of their own accord, forming and reforming patterns that hurt your eyes to follow. A faint, melodic humming emanates from it when your fingers make contact.",
            },
            {
              kind: 'speech',
              character: innerFemaleSectDiscipleActor,
              text: `"This was clutched in the talons of a half-formed creation, still wriggling, at the center of her workroom." Her voice drops to a whisper. "The First Elder examined it personally and went pale as winter frost. He sent for you specifically." She kneels suddenly, causing nearby pedestrians to stare. "Senior, the mountain bleeds with restless cloth. Whatever breakthrough Elder Needle Fairy attempted... well, we need your help."`,
            },
            {
              kind: 'flag',
              flag: needleFairyDisappearedFlag,
              value: '1',
              global: true,
            },
            {
              kind: 'quest',
              quest: needleFairysDisappearance.name,
            },
            {
              kind: 'updateCharacterDefinition',
              character: needleFairy.name,
            },
            {
              kind: 'analytics',
              type: 'progression',
              eventName: 'needleFairyDisappearanceStarted',
            },
          ],
        },
      ],
    },
  ],
};

export const needleFairyDisappearanceEventTrigger: TriggeredEvent = {
  event: needleFairyDisappearanceEvent,
  name: 'needleFairyDisappearanceEvent',
  trigger: 'breakthroughpillarCreationEarly > 0 && breakthroughpillarCreationEarly + 14 <= month',
  screens: ['location'],
  locations: settlementNames,
};
