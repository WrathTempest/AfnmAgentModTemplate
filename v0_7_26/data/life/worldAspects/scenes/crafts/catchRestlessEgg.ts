import type { AnimationType } from '../../../../../types/entityImage';
import type { WorldScene } from '../../../../../types/worldScene';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import { windSprite } from '../../../../vfx/sprites/wind';
import { finishSolo, solo } from '../shared/activities';
import { arc, ease, mix, peak, pulse, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const catchRestlessEggScene: WorldScene = {
  id: 'catch-restless-egg',
  inputs: solo('catch-restless-egg', ['explore', 'transport'], ['enlightenment', 'heartland']),
  steps: [
    {
      kind: 'animation',
      activity: 'Catching a hatching egg',
      duration: 7.25,
      reach: 4,
      tracks() {
        const warm = peak(0.35, 1.4, 2.34);
        const leap = smoothStep(2.35, 3.48);
        const run = (t: number) => ease(t, 2.75, 3.75) * (1 - ease(t, 4.94, 6.41));
        const save = smoothStep(3.43, 4.19);
        const lower = smoothStep(5.53, 6.39);
        const pose = (t: number): AnimationType =>
          t > 2.45 && t < 3.04 ? 'hit' : supportPose(t, 0.23, 6.63);
        const x = (t: number) => 2.11 * run(t) - 0.33 * pulse(t, 2.39, 2.76, 3.15);
        const eggX = (t: number) =>
          mix(1.34 + 1.99 * leap(t), x(t) + 0.74, save(t)) + 0.6 * lower(t);
        const eggY = (t: number) =>
          -0.96 - arc(leap(t)) * 2.7 - 0.74 * leap(t) - arc(save(t)) * 0.6 + 0.74 * lower(t);
        return [
          actor({
            pose,
            x,
            y: 0,
            lift: (t) => 0.32 * arc(save(t)),
            lean: (t) => 0.21 * (warm(t) + arc(leap(t))),
            crouch: (t) => warm(t) * 0.5,
          }),
          { kind: 'shadow', x: 1.34, y: 0, width: 2.24 },
          { kind: 'sprite', image: props.basket, x: 1.34, y: -0.65, width: 1.97, depth: -0.12 },
          effect(supportQiSprite, { start: 0.54, duration: 1.97, x: 1.34, y: -1.1, width: 3.73 }),
          effect(windSprite, { start: 2.42, duration: 1.4, x: 1.34, y: -1.1, width: 4.3 }),
          {
            kind: 'sprite',
            image: props.egg,
            x: eggX,
            y: eggY,
            width: 1.16,
            rotation: (t) => 0.25 * Math.sin(21 * t) * warm(t) + 3 * leap(t) * (1 - save(t)),
            depth: 0.25,
          },
          effect(goldburstSprite, {
            start: 3.64,
            duration: 0.96,
            x: (t) => x(t) + 0.74,
            y: -1.79,
            width: 2.58,
          }),
        ];
      },
    },
    finishSolo('catch-restless-egg', 'Caught a hatching beast egg'),
  ],
};
