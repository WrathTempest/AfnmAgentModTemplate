import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { pair, bond, finishBond, partners, tie } from '../shared/activities';
import { arc, pulse, smoothStep, windowed } from '../shared/motion';
import { props } from '../shared/props';
import { effect } from '../shared/segments';

export const reunionScene: WorldScene = {
  id: 'reunion',
  inputs: bond(
    'reunion',
    (a, b) => a.state.relationship === 'beloved' && a.state.partner === b.seed,
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Lighting a lantern together',
      duration: 8.6,
      tracks() {
        const together = windowed(0.29, 8.37, 1.31);
        const part = windowed(3.08, 8.37, 1.32);
        const rise = smoothStep(4.03, 7.96);
        const x = (t: number) => 0.57 * Math.sin(t * 2.19) * rise(t);
        const y = (t: number) => -1.42 - 5.46 * rise(t);
        const lamp = windowed(3.43, 8.14, 0.76);
        return [
          ...pair.flatMap((role): WorldSceneTrack[] => {
            const delay = role === 'partner' ? 1 : 0;
            const d = role === 'partner' ? -1 : 1;
            const run = (t: number) => arc(together(t));
            const bounce = (t: number) => run(t) * Math.abs(Math.sin(8 * t + delay)) * 0.23;
            const lean = (t: number) => 0.19 * run(t) + 0.12 * together(t) - 0.3 * part(t);
            return [
              partners({
                role,
                pose: (t) => (together(t) > 0.61 ? 'support' : 'idle'),
                x: (t) => d * (1.72 * together(t) - 0.95 * part(t)),
                y: (t) => d * 0.23 * together(t),
                lift: bounce,
                lean: (t) => d * lean(t),
                facing: d > 0 ? 'forward' : 'backward',
                crouch: (t) => 0.19 * pulse(t, 1.43, 1.72, 2.24),
              }),
            ];
          }),
          { kind: 'shadow', x, y: 0, width: 1.68, opacity: (t) => 0.38 * lamp(t) * (1 - rise(t)) },
          {
            kind: 'sprite',
            image: props.lantern,
            x,
            y,
            width: (t) => 1.35 - rise(t) * 0.34,
            rotation: (t) => 0.13 * Math.sin(3 * t),
            opacity: lamp,
            depth: 0.32,
          },
          effect(petalsSprite, {
            start: 1.18,
            duration: 2.42,
            x: 0,
            y: -1.59,
            width: 6.5,
            opacity: 0.86,
            depth: -0.37,
          }),
          effect(goldburstSprite, { start: 3.81, duration: 1.08, x: 0, y: -1.82, width: 3.69 }),
          effect(petalsSprite, {
            start: 4.76,
            duration: 2.38,
            x,
            y: (t) => y(t) + 0.79,
            width: 4.35,
            facing: 'backward',
            opacity: 0.83,
            depth: -0.33,
          }),
        ];
      },
    },
    finishBond(['Reunited with'], (a, b) => {
      tie(a, b, 'beloved');
      a.plan = ['floating-lantern', 'meditate', 'breakthrough'];
      b.plan = ['art-fan-gust', 'meditate', 'breakthrough'];
    }),
  ],
};
