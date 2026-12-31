import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import { finishSolo, solo } from '../shared/activities';
import { arc, ease, envelope } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const warmEggScene: WorldScene = {
  id: 'warm-egg',
  inputs: solo('warm-egg', ['explore', 'patrol', 'transport']),
  steps: [
    {
      kind: 'animation',
      activity: 'Warming the egg',
      duration: 6.9,
      reach: 3,
      tracks() {
        const place = envelope(0.51, 1.51, 5.38, 6.49);
        const warm = envelope(1.42, 2.57, 4.21, 5.31);
        const pulse1 = (t: number) => arc(ease(t, 2.67, 3.33));
        const pulse2 = (t: number) => arc(ease(t, 3.94, 4.92));
        const recoil = (t: number) => 0.31 * pulse1(t) + 0.69 * pulse2(t);
        const x = (t: number) => 0.71 + 1.1 * place(t);
        return [
          actor({
            pose: (t) => supportPose(t, 0.29, 6.53),
            x: (t) => 0.46 * arc(place(t)) - 0.26 * recoil(t),
            y: 0,
            lean: (t) => 0.19 * place(t) - 0.33 * recoil(t),
            crouch: (t) => 0.58 * place(t),
          }),
          { kind: 'shadow', x: 1.81, y: 0, width: 2.4 },
          { kind: 'sprite', image: props.basket, x: 1.81, y: -0.53, width: 2.18, depth: -0.12 },
          ...[-1, 1].flatMap((side): WorldSceneTrack[] => {
            const orbit = (t: number) => (t - 1.74) * Math.PI;
            const dx = (t: number) => Math.cos(orbit(t)) * side;
            const dz = (t: number) => Math.sin(orbit(t)) * side;
            return [
              {
                kind: 'sprite',
                image: props.amber,
                x: (t) => x(t) + 0.95 * dx(t),
                y: (t) => -1.12 + 0.41 * dz(t),
                width: (t) => 0.74 * warm(t),
                rotation: orbit,
                opacity: warm,
                depth: (t) => (dz(t) > 0 ? 0.27 : -0.19),
              },
            ];
          }),
          {
            kind: 'sprite',
            image: props.egg,
            x,
            y: (t) => -1.42 + 0.46 * place(t) - 1.44 * recoil(t),
            width: 1.31,
            rotation: (t) =>
              -0.23 * (1 - place(t)) + 0.26 * Math.sin(22 * t) * (warm(t) - recoil(t)),
          },
          effect(cinderHitSprite, {
            start: 1.61,
            duration: 1.51,
            x,
            y: -1,
            width: 2.72,
            opacity: 0.91,
            depth: 0.01,
          }),
          effect(goldburstSprite, { start: 2.67, duration: 1.08, x, y: -1.44, width: 3.39 }),
          effect(supportQiSprite, {
            start: 3.41,
            duration: 2.01,
            x,
            y: -1.76,
            width: 4.59,
            depth: 0.02,
          }),
          {
            kind: 'sprite',
            image: props.cracks,
            x,
            y: (t) => -0.96 - 1.44 * recoil(t),
            width: 0.95,
            rotation: 0.2,
            opacity: (t) => ease(t, 4.29, 4.91) * place(t),
            depth: 0.25,
          },
        ];
      },
    },
    finishSolo('warm-egg', 'Hatched a spirit beast'),
  ],
};
