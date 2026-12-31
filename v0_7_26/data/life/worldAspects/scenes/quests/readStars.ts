import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { stormburstSprite } from '../../../../vfx/sprites/stormburst';
import { finishSolo, solo } from '../shared/activities';
import { ease, envelope, mix, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';

export const readStarsScene: WorldScene = {
  id: 'read-stars',
  inputs: solo('read-stars', ['explore', 'patrol', 'transport']),
  steps: [
    {
      kind: 'animation',
      activity: 'Reading the stars',
      duration: 7.8,
      reach: 3.6,
      tracks() {
        const set = envelope(0.46, 1.15, 6.2, 7.15);
        const look = peak(0.74, 1.59, 2.61);
        const trace = envelope(2.26, 3.62, 5.1, 6.41);
        const note = peak(5.13, 6.2, 7.38);
        const x = (t: number) => 0.75 + 1.15 * set(t);
        const y = (t: number) => -1.5 + 0.47 * set(t);
        const turn = (t: number) => ease(t, 2.51, 4.65) * Math.PI;
        const chart = envelope(4.32, 4.95, 6.69, 7.35);
        return [
          actor({
            pose: (t) => (set(t) > 0.05 || note(t) > 0.05 ? 'support' : 'idle'),
            x: (t) => 0.42 * look(t) - 0.31 * trace(t),
            y: 0,
            lean: (t) => 0.22 * look(t) - 0.25 * trace(t) + 0.15 * note(t),
            crouch: (t) => 0.41 * look(t),
          }),
          { kind: 'shadow', x, y: 0, width: 2.34, opacity: (t) => 0.49 * set(t) },
          {
            kind: 'sprite',
            image: props.lens,
            x,
            y,
            width: 1.75,
            rotation: (t) => 0.32 * look(t) - 0.36 * trace(t),
            opacity: set,
          },
          effect(stormburstSprite, {
            start: 1.22,
            duration: 1.52,
            x,
            y: (t) => y(t) - 0.47,
            width: 3.96,
          }),
          ...[props.gem, props.amber, props.ruby, props.amethyst, props.jade].flatMap(
            (stone, i): WorldSceneTrack[] => {
              const rise = smoothStep(1.62 + i * 0.24, 2.87 + i * 0.24);
              const sink = smoothStep(4.7 + i * 0.18, 5.68 + i * 0.18);
              const angle = (t: number) => (2 * Math.PI * i) / 5 + turn(t);
              const sx = (t: number) => mix(x(t), 1.19 + 1.81 * Math.cos(angle(t)), rise(t));
              const sy = (t: number) => mix(y(t), -4.26 + 1.13 * Math.sin(angle(t)), rise(t));
              return [
                {
                  kind: 'sprite',
                  image: stone,
                  x: (t) => mix(sx(t), 0.63, sink(t)),
                  y: (t) => mix(sy(t), -1.42, sink(t)),
                  width: (t) => 0.83 * (rise(t) - sink(t)),
                  rotation: angle,
                },
                {
                  kind: 'effect',
                  sheet: goldburstSprite,
                  phase: (t) => (t - 3.56 - i * 0.15) / 0.97,
                  x: sx,
                  y: sy,
                  width: 1.79,
                  opacity: 0.62,
                },
              ];
            },
          ),
          {
            kind: 'sprite',
            image: props.scroll,
            x: 0.62,
            y: -1.43,
            width: (t) => 1.84 * chart(t),
            rotation: (t) => 0.14 * note(t),
            depth: 0.03,
          },
          effect(inscriptionSprite, {
            start: 5.51,
            duration: 1.72,
            x: 0.73,
            y: -1.72,
            width: 3.87,
          }),
        ];
      },
    },
    finishSolo('read-stars', 'Charted the stars'),
  ],
};
