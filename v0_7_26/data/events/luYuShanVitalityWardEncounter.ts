import { LocationEvent } from '../../types';
import { lifeFoundation } from '../items/pillarShards/pc/absorbers/craftable/lifeFoundation';

export const luYuShanVitalityWardEncounter: LocationEvent = {
  rarity: 'incandescent',
  condition: '1',
  cooldown: {
    min: 3,
    max: 6,
    key: 'luYuShanVitalityWardEncounter',
  },
  event: [
    {
      kind: 'text',
      text: 'You climb halfway up the pass before the wind shifts and the air around you turns ashy and bitter. The wards along these passes hold the corrupt qi from the wastes off the road. Twenty paces up the trail, one of them has split across the waist, its carving broken through the centre. Someone has placed a glowing shard into its core in what seems to be a crude attempt at repair, but still the ward flickers fitfully.',
    },
    {
      kind: 'choice',
      choices: [
        {
          text: 'Move on past the column.',
          children: [
            {
              kind: 'text',
              text: 'You step around the column and keep walking the path.',
            },
            {
              kind: 'exit',
            },
          ],
        },
        {
          text: 'Wake the ward.',
          children: [
            {
              kind: 'text',
              text: 'You set your shoulder against the broken column and trace the split in the carving with your thumb, working out where the line has to be re-cut to take the qi back through.',
            },
            // Vague concept: a pass ward that filters the harsh qi from
            // the wastes off the road. One source at the base routes
            // north up the column through boost cells into a single
            // sealing absorber at the top. Multiply only pool. Numbers
            // are placeholders for the user to tune.
            {
              kind: 'formationPuzzle',
              flagPrefix: 'luYuShanPassWard',
              displayName: 'Pass Ward',
              layout: `     
  . . a1 . .
  . . #  . .
  . # o3 # .
  . . .  . .
  . . s3 . .
              `,
              pool: {
                nodes: [
                  { nodeId: 'forkLeft', count: 3 },
                  { nodeId: 'forkRight', count: 3 },
                  { nodeId: 'addOne', count: 1 },
                ],
                glyphs: [],
              },
              winCondition: [{ glyph: 'a1', minActivated: 1 }],
              success: [
                {
                  kind: 'text',
                  text: 'The ward catches. The corrupt air pulls back down through the channels and the air begins to clear. Wedged into the centre of the carving, where someone tried to brace the broken line before you arrived, sits a shard. You pry it loose and pocket it.',
                },
                {
                  kind: 'addItem',
                  item: { name: lifeFoundation.name },
                  amount: '1',
                },
              ],
              failure: [
                {
                  kind: 'text',
                  text: 'The bitter taste sticks to the back of your tongue and the dust-laden air keeps washing around the column into the pass behind it. You stand and walk on through it, breathing shallow.',
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
