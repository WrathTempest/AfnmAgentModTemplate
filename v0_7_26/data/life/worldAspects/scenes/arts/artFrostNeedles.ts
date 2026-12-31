import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { frostSprite } from '../../../../vfx/sprites/frost';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import { finishSolo, solo } from '../shared/activities';
import { ease, envelope, mix, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';

export const artFrostNeedlesScene: WorldScene = {
  id: 'art-frost-needles',
  inputs: solo('art-frost-needles', ['explore', 'patrol'], ['ice', 'everblack']),
  steps: [
    {
      kind: 'animation',
      activity: 'Casting frost needles',
      duration: 6.7,
      reach: 4.8,
      tracks() {
        const summon = envelope(0.24, 1.91, 2.4, 3.24);
        const cast = peak(2.48, 2.97, 4.69);
        return [
          actor({
            pose: (t) => (cast(t) > 0.32 ? 'offensive' : summon(t) > 0 ? 'support' : 'idle'),
            x: (t) => -0.39 * summon(t) + 0.52 * cast(t),
            y: 0,
            lift: (t) => 0.42 * summon(t),
            lean: (t) => 0.19 * cast(t),
          }),
          ...[0, 1, 2].flatMap((i): WorldSceneTrack[] => {
            const rise = smoothStep(0.48 + 0.35 * i, 1.59 + 0.31 * i);
            const start = 2.74 + 0.47 * i;
            const fall = smoothStep(start, start + 0.57);
            const x = 1.57 + 1.26 * i;
            const y = (t: number) => mix(-1.38, -4.29 - 0.32 * i, rise(t));
            const crystal = (t: number) =>
              ease(t, start + 0.52, start + 0.83) - ease(t, 5.43, 5.73);
            return [
              {
                kind: 'sprite',
                image: props.needle,
                x: (t) => mix(0.34, x, rise(t)),
                y: (t) => mix(y(t), -0.25, fall(t)),
                width: 1.32,
                rotation: (t) => 0.33 - rise(t) * 1.22,
                opacity: (t) => rise(t) * (1 - fall(t)),
              },
              {
                kind: 'effect',
                sheet: frostSprite,
                phase: (t) => (t - start - 0.38) / 1.34,
                x,
                y: -1.42,
                width: 3.72,
              },
              {
                kind: 'sprite',
                image: props.iceShard,
                x,
                y: -0.51,
                width: (t) => 1.17 * crystal(t),
                rotation: i * 0.52,
              },
            ];
          }),
          effect(prismHitSprite, { start: 5.21, duration: 1.34, x: 2.85, y: -1.04, width: 4.69 }),
        ];
      },
    },
    finishSolo('art-frost-needles', 'Cast a volley of frost needles'),
  ],
};
