import type { AnimationType } from '../../../../../types/entityImage';
import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import { finishSolo, solo } from '../shared/activities';
import { ease, mix, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const artSkyShotScene: WorldScene = {
  id: 'art-sky-shot',
  inputs: solo('art-sky-shot', ['explore', 'patrol'], ['halfmade', 'heartland', 'sunderedSky']),
  steps: [
    {
      kind: 'animation',
      activity: 'Shooting a falling gem',
      duration: 5.9,
      reach: 4.9,
      tracks() {
        const toss = peak(0.66, 1.23, 1.89);
        const draw = peak(1.53, 2.53, 2.94);
        const release = peak(2.62, 2.92, 3.79);
        const pose = (t: number): AnimationType =>
          release(t) > 0.41 ? 'offensive' : supportPose(t, 0.29, 4.25);
        const u = (t: number) => Math.max(0, Math.min(1, (t - 1.17) / 2.19));
        const crack = smoothStep(3.36, 3.5);
        const shot = smoothStep(2.86, 3.42);
        const arrow = (t: number) => ease(t, 1.59, 2.12) - crack(t);
        return [
          actor({
            pose,
            x: (t) => 0.34 * toss(t) - 0.83 * draw(t) + 0.34 * release(t),
            y: 0,
            lean: (t) => 0.14 * (toss(t) + release(t) - draw(t)),
            crouch: (t) => 0.24 * draw(t),
          }),
          {
            kind: 'sprite',
            image: props.gem,
            x: (t) => 1.1 + 2.79 * u(t),
            y: (t) => -1.48 - 2.37 * u(t) - 7.52 * u(t) * (1 - u(t)),
            width: 1.37,
            rotation: (t) => u(t) * Math.PI * 2,
            opacity: (t) => ease(t, 0.27, 0.78) - crack(t),
          },
          {
            kind: 'sprite',
            image: props.arrow,
            x: (t) => mix(0.83 - 0.69 * draw(t), 3.09, shot(t)),
            y: (t) => mix(-1.47, -3.26, shot(t)),
            width: 1.81,
            rotation: -2.98,
            opacity: arrow,
          },
          effect(goldburstSprite, {
            start: 2.57,
            duration: 0.69,
            x: 1.19,
            y: -1.88,
            width: 2.69,
            opacity: 0.87,
            depth: -0.1,
          }),
          effect(prismHitSprite, { start: 3.33, duration: 1.24, x: 3.86, y: -3.87, width: 5.42 }),
          ...[-1.33, -0.27, 0.69].flatMap((dx, i): WorldSceneTrack[] => {
            const drop = smoothStep(3.41, 4.85 + 0.18 * i);
            return [
              {
                kind: 'sprite',
                image: props.gem,
                x: (t) => 3.89 + dx * drop(t),
                y: (t) => -3.85 + 3.62 * drop(t) * drop(t),
                width: 0.46,
                rotation: (t) => dx * drop(t) * 7,
                opacity: (t) => crack(t) * (1 - drop(t)),
              },
            ];
          }),
        ];
      },
    },
    finishSolo('art-sky-shot', 'Shot a falling gem out of the air'),
  ],
};
