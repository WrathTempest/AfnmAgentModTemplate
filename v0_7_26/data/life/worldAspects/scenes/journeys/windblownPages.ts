import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { windSprite } from '../../../../vfx/sprites/wind';
import { finishSolo, solo } from '../shared/activities';
import { ease, fadeWindow, mix } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';

export const windblownPagesScene: WorldScene = {
  id: 'windblown-pages',
  inputs: solo('windblown-pages', ['explore'], ['enlightenment', 'heartland', 'sunderedSky']),
  steps: [
    {
      kind: 'animation',
      activity: 'Catching loose pages',
      duration: 8,
      reach: 5,
      tracks() {
        const read = (t: number) => fadeWindow(t, 0.14, 6.38, 0.55);
        const chase = (t: number) => fadeWindow(t, 2.58, 7.5, 1.13);
        const catchPage = (t: number) => fadeWindow(t, 3.62, 4.91, 0.45);
        const x = (t: number) => 2.14 * chase(t);
        const y = (t: number) => -0.35 * Math.sin(Math.PI * chase(t));
        const jump = (t: number) => 0.94 * Math.sin(Math.PI * ease(t, 3.61, 4.76));
        return [
          actor({
            pose: (t) => (catchPage(t) > 0.3 ? 'offensive' : read(t) > 0.1 ? 'support' : 'idle'),
            x,
            y,
            lift: jump,
            lean: (t) => 0.16 * Math.sin(chase(t) * Math.PI),
            facing: (t) => ((t > 6.38 && t < 7.5 ? -1 : 1) > 0 ? 'forward' : 'backward'),
          }),
          {
            kind: 'sprite',
            image: props.book,
            x: (t) => x(t) + 0.81,
            y: (t) => y(t) - 1.38 - jump(t),
            width: 1.72,
            rotation: (t) => 0.06 + 0.36 * chase(t),
            opacity: read,
            depth: 0.46,
          },
          effect(windSprite, { start: 1.15, duration: 1.7, x: 1.3, y: -1.95, width: 5.65 }),
          ...[0, 1, 2].flatMap((i): WorldSceneTrack[] => {
            const u = (t: number) => t - i * 0.31;
            const blow = (t: number) => ease(u(t), 1.5, 3.83);
            const fall = (t: number) => ease(u(t), 3.9, 5.46);
            const flutter = (t: number) => Math.sin(u(t) * 5);
            return [
              {
                kind: 'sprite',
                image: props.paper,
                x: (t) => mix(0.8 + blow(t) * (3.32 - i * 0.72), x(t) + 0.81, fall(t)),
                y: (t) => mix(-1.49 - blow(t) * 1.77 + flutter(t) * 0.48, y(t) - 1.41, fall(t)),
                width: 1.1,
                rotation: (t) => blow(t) * Math.PI * 2 + flutter(t) * 0.51,
                opacity: (t) => fadeWindow(u(t), 1.5, 5.55),
                depth: 0.52,
              },
            ];
          }),
        ];
      },
    },
    finishSolo('windblown-pages', 'Recovered the scattered pages'),
  ],
};
