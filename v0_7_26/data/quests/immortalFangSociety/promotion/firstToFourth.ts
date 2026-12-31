import { Quest } from '../../../../types';
import { realmbreaker } from '../../../../util/realmbreaker';
import { immortalFangSecretary } from '../../../characters/immortalFangSecretary';
import {
  crystalShoreName,
  immortalFangSocietyName,
  shenHendaCityName,
} from '../../../locations/locationNames';
import { ratascarRealmbreaker } from '../../../monsters/bodyForging/ratascar';

const firstToFourthComplete = 'firstToFourthComplete';

export const firstToFourth: Quest = {
  name: 'First To Fourth',
  description:
    'Reports of a Ratascar Realmbreaker have been confirmed. Its defeat will earn you a promotion within the Immortal Fang Society.',
  category: 'guild',
  guild: immortalFangSocietyName,
  steps: [
    {
      kind: 'event',
      hint: 'Defeat the Ratascar Realmbreaker in the Crystal Shore.',
      completionCondition: firstToFourthComplete,
      event: {
        location: crystalShoreName,
        steps: [
          {
            kind: 'text',
            text: "Following the First Fang's orders, you arrive at the Crystal Shore where the Ratascar Realmbreaker was last spotted. The qi here feels wrong - thin and ragged, as if something has been feeding on it.",
          },
          {
            kind: 'text',
            text: "You don't have to search long. A torn robe catches your eye, the fabric bearing the unmistakable insignia of the Immortal Fang Society. One of your fellow initiates lies sprawled in the sand, their qi completely drained.",
          },
          {
            kind: 'text',
            text: 'A low growl echoes across the shore. There - hunched over what might have been another victim - the beast itself. Ratlike, but wrong in every conceivable way. Its form ripples with stolen qi as it turns toward you, intelligence gleaming in those predatory eyes.',
          },
          {
            kind: 'combat',
            enemies: [realmbreaker(ratascarRealmbreaker)[0]],
            victory: [
              {
                kind: 'text',
                text: "The Ratascar's final shriek echoes across the shore before it collapses. Blood pools in the sand as you approach the corpse. The head comes away easier than expected - proof of just how much punishment this thing had already taken from other hunters.",
              },
              {
                kind: 'flag',
                flag: firstToFourthComplete,
                value: '1',
                global: true,
              },
            ],
            defeat: [
              {
                kind: 'text',
                text: "Claws rake across your ribs. Blood. Pain. The creature's strength far exceeds your own. You stumble backward, retreating as the beast returns to its grisly meal.",
              },
            ],
          },
        ],
      },
    },
    {
      kind: 'event',
      hint: 'Return to the Immortal Fang Society in Shen Henda City to report your victory.',
      event: {
        location: shenHendaCityName,
        steps: [
          {
            kind: 'location',
            location: immortalFangSocietyName,
          },
          {
            kind: 'text',
            text: 'The secretary glances up from her desk as you enter, her expression shifting from casual interest to genuine surprise at your survival.',
          },
          {
            kind: 'speech',
            character: immortalFangSecretary.name,
            pose: 'smiling',
            text: `"Well, well. Still breathing, I see." Her eyes drop to the wrapped bundle you carry. "Tell me you've got something to show for nearly getting yourself killed."`,
          },
          {
            kind: 'text',
            text: "You unwrap the Ratascar's severed head, placing it on her desk with a wet thud. She leans back slightly, nose wrinkling.",
          },
          {
            kind: 'speech',
            character: immortalFangSecretary.name,
            text: `"Revolting creature, but genuine." She prods it with her brush handle. "The First Fang will be pleased. Welcome to the ranks of Mist Walker, {forename}."`,
          },
          {
            kind: 'advanceGuildRank',
            guild: immortalFangSocietyName,
          },
          {
            kind: 'speech',
            character: immortalFangSecretary.name,
            pose: 'stern',
            text: `"Don't let it go to your head. There are far worse things out there than a hungry Ratascar."`,
          },
        ],
      },
    },
  ],
  rewards: [],
};
