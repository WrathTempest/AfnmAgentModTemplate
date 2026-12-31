import type { AnimationType } from '../../../../../types/entityImage';
import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { qiAttackSprite } from '../../../../vfx/sprites/qi-attack';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import { windSprite } from '../../../../vfx/sprites/wind';
import { finishSolo, solo } from '../shared/activities';
import { ease, mix, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const artStoneSplittingPalmScene: WorldScene = {
  id: 'art-stone-splitting-palm',
  inputs: solo('art-stone-splitting-palm', ['explore', 'patrol'], ['tempering', 'emberdrift']),
  steps: [
    {
      kind: 'animation',
      activity: 'Splitting a boulder',
      duration: 6.1,
      reach: 4.5,
      tracks() {
        const stamp = peak(0.65, 1.53, 2.14);
        const wind = peak(2.23, 2.97, 3.11);
        const flight = (t: number) => Math.max(0, Math.min(1, (t - 3.1) / 1.7));
        const jump = (t: number) => 4 * flight(t) * (1 - flight(t));
        const hit = peak(3.54, 3.95, 4.64);
        const land = peak(4.79, 4.98, 5.46);
        const x = (t: number) => 0.36 * stamp(t) - 0.47 * wind(t) + 0.97 * jump(t);
        const pose = (t: number): AnimationType =>
          hit(t) > 0.39 ? 'offensive' : supportPose(t, 0.42, 5.41);
        const rock = 2.63;
        const lift = smoothStep(1.53, 3.54);
        const split = smoothStep(3.92, 4.04);
        return [
          actor({
            pose,
            x,
            y: 0,
            lift: (t) => 2.35 * jump(t),
            lean: (t) => 0.21 * hit(t) - 0.13 * wind(t),
            crouch: (t) => 0.5 * (stamp(t) + wind(t) + land(t)),
          }),
          {
            kind: 'shadow',
            x: rock,
            y: 0,
            width: 2.45,
            opacity: (t) => (0.56 - 0.32 * lift(t)) * (1 - split(t)),
          },
          {
            kind: 'sprite',
            image: props.ledge,
            x: rock,
            y: (t) => -0.94 - 2.87 * lift(t),
            width: 2.24,
            rotation: (t) => 0.83 * lift(t),
            opacity: (t) => 1 - split(t),
          },
          effect(windSprite, {
            start: 1.35,
            duration: 1.08,
            x: (t) => 1.32 + 1.3 * lift(t),
            y: -0.45,
            width: 3.68,
          }),
          effect(supportQiSprite, {
            start: 1.86,
            duration: 1.8,
            x: rock,
            y: -1.92,
            width: 4.17,
            opacity: 0.86,
            depth: -0.1,
          }),
          effect(qiAttackSprite, { start: 3.68, duration: 0.79, x: 1.96, y: -3.72, width: 3.52 }),
          effect(goldburstSprite, { start: 3.86, duration: 0.91, x: 2.46, y: -3.81, width: 4.22 }),
          ...[-1.09, -0.18, 0.75, 1.55].flatMap((dx, i): WorldSceneTrack[] => {
            const u = (t: number) => Math.min(1, (t - 3.92) / (1.02 + i * 0.12));
            const w = i % 2 ? 0.56 : 0.87;
            const y = (t: number) => mix(-3.81, -w * 0.44, u(t)) - (5 + i) * u(t) * (1 - u(t));
            const alpha = (t: number) => split(t) - ease(t, 5.38, 5.96);
            return [
              {
                kind: 'sprite',
                image: props.ledge,
                x: (t) => rock + u(t) * dx,
                y,
                width: w,
                rotation: (t) => u(t) * dx * 4,
                opacity: alpha,
              },
              {
                kind: 'shadow',
                x: (t) => rock + u(t) * dx,
                y: 0,
                width: w,
                opacity: (t) => alpha(t) * 0.38,
              },
            ];
          }),
        ];
      },
    },
    finishSolo('art-stone-splitting-palm', 'Split a boulder with one palm'),
  ],
};
