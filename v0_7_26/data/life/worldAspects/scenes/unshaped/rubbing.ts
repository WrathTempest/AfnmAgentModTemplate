import type { WorldScene } from '../../../../../types/worldScene';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import * as callings from '../shared/callings';
import { arc, ease, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const rubbingScene: WorldScene = {
  id: 'unshaped-rubbing',
  inputs: traveller(
    [callings.seeker, callings.scribe],
    signs.manual,
    clue('unshaped-rubbing', signs.manual, (p) => p.item === 'tally'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Taking a rubbing of a Pillar verse',
      duration: 8.4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.manual(person);
        const rise = smoothStep(0.3, 1.7);
        const settle = smoothStep(6.26, 7.96);
        const stone = (t: number) => rise(t) - settle(t);
        const trace = windowed(1.84, 5.61);
        const bind = smoothStep(5.2, 6.39);
        const take = smoothStep(6.55, 7.83);
        return [
          actor({
            pose: (t) => (t < 0.41 || t > 7.78 ? 'idle' : 'support'),
            x: (t) => 0.59 * trace(t),
            y: 0,
            lean: (t) => 0.22 * trace(t),
            crouch: (t) => 0.44 * trace(t) * (0.5 + 0.5 * Math.cos(t * 5.6)),
          }),
          { kind: 'shadow', x: 2.13, y: 0, width: 2.4, opacity: (t) => 0.58 * stone(t) },
          {
            kind: 'sprite',
            image: props.stone,
            x: 2.13,
            y: (t) => 1.04 - 2.22 * stone(t),
            width: 2.54,
            opacity: stone,
            depth: -0.31,
          },
          {
            kind: 'sprite',
            image: props.paper,
            x: 2.05,
            y: -1.42,
            width: 1.91,
            rotation: 0.1,
            opacity: windowed(1.03, 6.03),
            depth: -0.12,
          },
          {
            kind: 'sprite',
            image: props.brush,
            x: (t) => 1.97 + 0.47 * Math.sin(t * 5.6),
            y: (t) => -1.91 + 0.33 * Math.cos(t * 5.6),
            width: 1.51,
            rotation: 0.45,
            opacity: trace,
            depth: 0.21,
          },
          {
            kind: 'sprite',
            image: props.jadeScript,
            x: 2.08,
            y: -1.35,
            width: 1.55,
            rotation: 0.1,
            opacity: (t) => ease(t, 2.22, 5.09) - bind(t),
          },
          effect(resonant ? goldburstSprite : inscriptionSprite, {
            start: 4.36,
            duration: 2.15,
            x: 2.09,
            y: -1.49,
            width: 4.64,
          }),
          {
            kind: 'sprite',
            image: props.book,
            x: (t) => 2.04 - 1.4 * take(t),
            y: (t) => -1.4 - 0.86 * arc(take(t)),
            width: 1.73,
            rotation: (t) => 0.6 * (1 - take(t)),
            opacity: (t) => bind(t) - ease(t, 7.44, 8.11),
          },
        ];
      },
    },
    complete(outcomes.manual, 'Copied a Pillar verse from raw stone'),
  ],
};
