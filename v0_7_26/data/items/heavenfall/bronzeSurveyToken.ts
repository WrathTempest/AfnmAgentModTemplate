import type { MiscItem } from '../../../types/item';
import icon from '../../../assets/item/tokens/formationToken.png';
import { fallenRoadWatchExamined } from '../../quests/questFlags';

export const bronzeSurveyToken: MiscItem = {
  kind: 'misc',
  name: 'Unfamiliar Bronze Token',
  description:
    'A thin bronze disc with fine channels cut around a central hollow. Its edges are smooth from handling.',
  icon,
  realm: 'pillarCreation',
  rarity: 'empowered',
  stacks: 1,
  actions: [
    {
      name: 'Examine',
      event: [
        {
          kind: 'conditional',
          branches: [
            {
              condition: fallenRoadWatchExamined,
              children: [
                {
                  kind: 'text',
                  text: "You turn the token over, following the channels you saw repeated on the surveyors' slab. This is how they followed the other explorers through the ruins. Carrying it farther would let them follow your route too.",
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'text',
                  text: 'You rub a thumb over the bronze. Its shallow channels run beneath the rim and join on the other side, where a faint warmth lingers against your palm. You recognise formation work, but the little disc gives you no indication of what it does.',
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: 'Break the token',
      event: [
        {
          kind: 'choice',
          choices: [
            {
              text: 'Snap it in half.',
              children: [
                { kind: 'removeItem', item: { name: 'Unfamiliar Bronze Token' }, amount: '1' },
                {
                  kind: 'text',
                  text: 'You bend the disc until the bronze snaps across its channels. The warmth fades from the pieces. You grind their edges together, destroying the remaining glyphs before throwing them away.',
                },
              ],
            },
            { text: 'Keep it.', children: [] },
          ],
        },
      ],
    },
  ],
};
