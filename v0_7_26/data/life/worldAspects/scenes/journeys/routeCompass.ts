import type { WorldScene } from '../../../../../types/worldScene';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { windSprite } from '../../../../vfx/sprites/wind';
import { finishSolo, solo } from '../shared/activities';
import { ease, fadeWindow } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';

export const routeCompassScene: WorldScene = {
  id: 'route-compass',
  inputs: solo('route-compass', ['transport', 'explore', 'patrol']),
  steps: [
    {
      kind: 'animation',
      activity: 'Checking the compass',
      duration: 6.4,
      reach: 2,
      tracks() {
        const read = (t: number) => fadeWindow(t, 0.55, 5.85, 0.75);
        const check = (t: number) => fadeWindow(t, 1.7, 4.75);
        const point = (t: number) => fadeWindow(t, 4.45, 5.65);
        const turn = (t: number) => ease(t, 1.8, 3.7) * Math.PI * 3.5;
        return [
          actor({
            pose: (t) => (point(t) > 0.5 ? 'offensive' : read(t) > 0.15 ? 'support' : 'idle'),
            x: (t) => -0.22 * read(t) + 0.4 * point(t),
            y: 0,
            lean: (t) => 0.13 * (read(t) - point(t)),
          }),
          {
            kind: 'sprite',
            image: props.scroll,
            x: 0.86,
            y: (t) => -0.6 - read(t) * 0.82,
            width: (t) => 1.92 * read(t),
            rotation: (t) => 0.19 * Math.sin(3 * t),
            opacity: read,
          },
          {
            kind: 'sprite',
            image: props.disc,
            x: 1.48,
            y: (t) => -1.48 - check(t) * 0.85,
            width: 1.05,
            rotation: turn,
            opacity: check,
          },
          effect(goldburstSprite, { start: 3.58, duration: 0.82, x: 1.48, y: -2.33, width: 2.8 }),
          effect(windSprite, { start: 4.64, duration: 1.05, x: 1.88, y: -1.52, width: 3.85 }),
        ];
      },
    },
    finishSolo('route-compass', 'Charted a route'),
  ],
};
