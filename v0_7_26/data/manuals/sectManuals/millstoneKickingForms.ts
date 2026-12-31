import { ManualItem } from '../../../types';
import { deadlyRevolution } from '../../techniques/fist/manual/3/deadlyRevolution';
import { aggressiveAdvance } from '../../techniques/fist/2/aggressiveAdvance';
import { backstep } from '../../techniques/fist/2/backstep';
import { flashingFootwork } from '../../techniques/fist/2/flashingFootwork';
import { spinningKick } from '../../techniques/fist/3/spinningKick';
import { rendingClaw } from '../../techniques/fist/3/rendingClaw';

export const millstoneKickingFormsManual: ManualItem = {
  name: 'Millstone Kicking Forms',
  icon: deadlyRevolution.icon,
  realm: 'qiCondensation',
  kind: 'manual',
  highlightTechnique: deadlyRevolution.name,
  style: {
    name: 'Millstone Kicking Forms',
    stances: [
      {
        name: 'Set the Wheel',
        stance: [
          aggressiveAdvance.name,
          backstep.name,
          aggressiveAdvance.name,
          flashingFootwork.name,
          deadlyRevolution.name,
        ],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Grind the Ridge',
        stance: [
          spinningKick.name,
          spinningKick.name,
          spinningKick.name,
          spinningKick.name,
          rendingClaw.name,
        ],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Turn on the Heel',
        stance: [
          backstep.name,
          aggressiveAdvance.name,
          aggressiveAdvance.name,
          aggressiveAdvance.name,
          deadlyRevolution.name,
        ],
        stanceRule: { kind: 'rotation', position: 1 },
      },
    ],
  },
  description:
    'This manual contains the writings of Zhan Xuegang, a once rising inner disciple of the Nine Mountain Sect whose talent blazed like wildfire, his insight into the Fist path surpassing all his peers. One night whilst reading the founder\'s texts, he stumbled across one line. "Stagnation breeds weakness, you must flow to shatter the mountain." A simple phrase, but one he immediately incorporated into his stances, carrying the force of his advance into the turn of his heel.',
  stacks: 1,
  rarity: 'qitouched',
};
