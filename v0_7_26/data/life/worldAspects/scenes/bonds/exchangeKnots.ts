import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { silkKnotSprite } from '../../../../vfx/sprites/silk-knot';
import { pair, bond, finishBond, partners, tie } from '../shared/activities';
import { arc, ease, pulse, windowed } from '../shared/motion';
import { props } from '../shared/props';
import { effect } from '../shared/segments';

export const exchangeKnotsScene: WorldScene = {
  id: 'exchange-knots',
  inputs: bond(
    'exchange-knots',
    (a, b) => a.state.relationship === 'tea' && a.state.partner === b.seed,
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Tying matching love knots',
      duration: 8.2,
      tracks() {
        const meet = windowed(0.24, 7.87, 1.14);
        return [
          ...pair.flatMap((role): WorldSceneTrack[] => {
            const delay = role === 'partner' ? 1 : 0;
            const d = role === 'partner' ? -1 : 1;
            const toss = (t: number) => pulse(t - delay * 0.49, 1.3, 2.06, 2.77);
            const flight = (t: number) => ease(t - delay * 0.49, 2.04, 4.13);
            const catchKnot = (t: number) => pulse(t + delay * 0.49, 4.12, 4.63, 5.28);
            const bow = (t: number) => pulse(t - 0.22 * delay, 5.34, 6.08, 6.93);
            const x = (t: number) => 0.68 * meet(t) + 0.24 * toss(t) + 0.34 * catchKnot(t);
            const side = (t: number) => d * (2 * flight(t) - 1);
            const kx = (t: number) => side(t) * (1.58 - 0.59 * meet(t));
            const ky = (t: number) =>
              -1.42 - (role === 'partner' ? 1.13 : 2.49) * arc(flight(t)) - 0.37 * toss(t);
            const visible = windowed(0.74 + delay * 0.35, 7.74 - delay * 0.21);
            return [
              partners({
                role,
                pose: (t) => (meet(t) ? 'support' : 'idle'),
                x: (t) => d * x(t),
                y: 0,
                lean: (t) => d * (0.23 * toss(t) + 0.29 * bow(t)),
                facing: d > 0 ? 'forward' : 'backward',
                crouch: (t) => 0.38 * catchKnot(t),
              }),
              {
                kind: 'sprite',
                image: props.fateKnot,
                x: kx,
                y: ky,
                width: 1.19,
                rotation: (t) => -0.42 * side(t),
                opacity: visible,
              },
              {
                kind: 'sprite',
                image: role === 'partner' ? props.jade : props.ruby,
                x: kx,
                y: (t) => ky(t) - 0.52,
                width: 0.61,
                rotation: (t) => 0.4 * side(t),
                opacity: visible,
                depth: 0.21,
              },
              {
                kind: 'effect',
                sheet: goldburstSprite,
                phase: (t) => (t - 3.91 - delay * 0.49) / 0.88,
                x: kx,
                y: ky,
                width: 2.33,
              },
            ];
          }),
          effect(silkKnotSprite, {
            start: 2.44,
            duration: 1.98,
            x: 0,
            y: -2.42,
            width: 4.68,
            opacity: 0.8,
            depth: -0.2,
          }),
        ];
      },
    },
    finishBond(['Exchanged love knots with'], (a, b) => {
      tie(a, b, 'beloved', 'beloved', 'reunion');
      a.item = b.item = 'knot';
      a.plan = ['read-stars', 'send-letter', 'meet'];
      b.plan = ['incense-offering', 'lantern-vow', 'meet'];
    }),
  ],
};
