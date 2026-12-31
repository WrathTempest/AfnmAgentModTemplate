import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { windSprite } from '../../../../vfx/sprites/wind';
import { finishSolo, solo } from '../shared/activities';
import { envelope, pulse, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';

export const artFanGustScene: WorldScene = {
  id: 'art-fan-gust',
  inputs: solo('art-fan-gust', ['explore'], ['heartland', 'enlightenment', 'stitchwork']),
  steps: [
    {
      kind: 'animation',
      activity: 'Guiding petals on a gust of qi',
      duration: 6.8,
      reach: 5,
      tracks() {
        const open = envelope(0.43, 1.18, 5.59, 6.32);
        const sweep = (t: number) => pulse(t, 1.38, 1.96, 2.96) + pulse(t, 3.62, 4.08, 5.3);
        const raise = (t: number) => pulse(t, 0.62, 1.35, 1.94) + pulse(t, 2.97, 3.62, 4.08);
        const x = (t: number) => sweep(t) * 0.45 - raise(t) * 0.22;
        return [
          actor({
            pose: (t) => (sweep(t) > 0.5 ? 'offensive' : open(t) > 0.04 ? 'support' : 'idle'),
            x,
            y: 0,
            lean: (t) => 0.11 * sweep(t),
          }),
          {
            kind: 'sprite',
            image: props.fan,
            x: (t) => x(t) + 0.73 + sweep(t) * 0.63,
            y: (t) => -1.58 - raise(t) * 0.77 + 0.44 * sweep(t),
            width: (t) => 2.07 * open(t),
            rotation: (t) => 1.33 * sweep(t) - 0.71 * raise(t),
          },
          ...[1.64, 3.82].flatMap((start, i): WorldSceneTrack[] => {
            const u = smoothStep(start, start + 1.42);
            return [
              effect(windSprite, {
                start: start,
                duration: 1.55,
                x: (t) => 1.1 + u(t) * 2.51,
                y: (t) => -1.12 - i * u(t),
                width: 5.13 + i,
              }),
            ];
          }),
          ...[0, 1, 2, 3].flatMap((i): WorldSceneTrack[] => {
            const u = smoothStep(1.99 + i * 0.14, 3.31 + i * 0.12);
            const fly = smoothStep(4.02 + i * 0.09, 5.74 + i * 0.17);
            const angle = (t: number) => t * 3.32 + i * 1.37;
            const px = (t: number) => 2.31 + (0.92 - 0.12 * i) * Math.cos(angle(t)) + 1.3 * fly(t);
            const py = (t: number) =>
              -0.22 - u(t) * (1.33 + 0.22 * i + 0.86 * Math.sin(angle(t))) - fly(t) * 1.67;
            return [
              {
                kind: 'sprite',
                image: props.blossom,
                x: px,
                y: py,
                width: 0.56 + 0.08 * i,
                rotation: angle,
                opacity: (t) => u(t) * (1 - fly(t)),
              },
            ];
          }),
          effect(petalsSprite, { start: 4.21, duration: 1.83, x: 3.61, y: -2.72, width: 5.73 }),
        ];
      },
    },
    finishSolo('art-fan-gust', 'Swept petals up on a gust of qi'),
  ],
};
