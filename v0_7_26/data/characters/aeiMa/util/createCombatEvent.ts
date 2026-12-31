import { CharacterEncounter } from '../../../../types/character';
import { EnemyEntity } from '../../../../types/entity';
import { EventStep } from '../../../../types/event';
import { aeiMaName, aeiMaAidFlag } from '../aeiMaFlags';

export const createCombatEvent = (
  id: string,
  location: string | string[],
  intro: EventStep[],
  accept: EventStep[],
  enemies: EnemyEntity[],
  victory: EventStep[],
  defeat: EventStep[],
): CharacterEncounter => ({
  id: 'aeiMa' + id,
  condition: '1',
  event: [
    ...intro,
    {
      kind: 'choice',
      choices: [
        {
          text: `"Not right now"`,
          children: [
            {
              kind: 'speech',
              character: aeiMaName,
              pose: 'shrugging',
              text: `"Suit yourself. See you around."`,
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: `"Let's do this!"`,
          children: [
            {
              kind: 'teamUp',
              character: aeiMaName,
            },
            ...accept,
            {
              kind: 'combat',
              enemies,
              victory: [
                {
                  kind: 'approval',
                  character: aeiMaName,
                  amount: '1',
                },
                ...victory,
                {
                  kind: 'flag',
                  flag: aeiMaAidFlag,
                  value: `${aeiMaAidFlag} + 1`,
                  global: true,
                },
              ],
              defeat: [
                ...defeat,
                {
                  kind: 'exit',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
  cooldown: {
    min: 2,
    max: 6,
  },
  locations: Array.isArray(location) ? location : [location],
});
