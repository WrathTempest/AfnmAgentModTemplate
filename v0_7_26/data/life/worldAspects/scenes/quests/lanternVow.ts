import type { WorldScene } from '../../../../../types/worldScene';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { silkKnotSprite } from '../../../../vfx/sprites/silk-knot';
import { stormburstSprite } from '../../../../vfx/sprites/stormburst';
import { finishSolo, solo } from '../shared/activities';
import { ease, envelope, mix, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const lanternVowScene: WorldScene = {
  id: 'lantern-vow',
  inputs: solo('lantern-vow', ['explore', 'patrol', 'transport']),
  steps: [
    {
      kind: 'animation',
      activity: 'Lighting a guiding lantern',
      duration: 8,
      reach: 3.5,
      tracks() {
        const kneel = envelope(0.39, 1.14, 3.07, 4.16);
        const bow = peak(1.1, 1.89, 3.04);
        const lift = smoothStep(3.11, 4.64);
        const answer = smoothStep(3.83, 5.35);
        const rise = smoothStep(5.73, 7.84);
        const watch = envelope(3.92, 4.84, 6.45, 7.54);
        const x = (t: number) => 0.73 + 0.84 * kneel(t) + 0.33 * lift(t) + 0.93 * rise(t);
        const y = (t: number) => -1.39 + 0.36 * kneel(t) - 1.49 * lift(t) - 3.22 * rise(t);
        const otherX = (t: number) => mix(2.94, x(t) + 1.28, answer(t));
        const otherY = (t: number) => -4.55 + 1.33 * answer(t) - 3.42 * rise(t);
        const fade = (t: number) => 1 - ease(t, 7.03, 7.84);
        return [
          actor({
            pose: (t) => supportPose(t, 0.34, 7.45),
            x: (t) => -0.37 * watch(t),
            y: 0,
            lean: (t) => 0.48 * bow(t) - 0.18 * watch(t),
            crouch: (t) => 0.6 * kneel(t),
          }),
          { kind: 'shadow', x, y: 0, width: 1.73, opacity: (t) => 0.46 * kneel(t) },
          {
            kind: 'sprite',
            image: props.lantern,
            x,
            y,
            width: (t) => 1.24 - 0.38 * rise(t),
            rotation: (t) => 0.07 * Math.sin(4 * t),
            opacity: fade,
          },
          effect(goldburstSprite, { start: 1.57, duration: 1.49, x, y, width: 3.78 }),
          effect(petalsSprite, {
            start: 2.25,
            duration: 2.34,
            x,
            y: (t) => y(t) + 0.46,
            width: 4.16,
            opacity: 0.92,
            depth: 0.05,
          }),
          effect(stormburstSprite, {
            start: 3.44,
            duration: 1.62,
            x: otherX,
            y: otherY,
            width: 3.96,
          }),
          {
            kind: 'sprite',
            image: props.lantern,
            x: otherX,
            y: otherY,
            width: (t) => (0.97 - 0.37 * rise(t)) * answer(t),
            rotation: (t) => -0.12 * Math.sin(4 * t),
            opacity: fade,
          },
          effect(goldburstSprite, {
            start: 5.02,
            duration: 1.16,
            x: (t) => (x(t) + otherX(t)) / 2,
            y: -3.09,
            width: 3.17,
          }),
          effect(silkKnotSprite, {
            start: 5.36,
            duration: 1.72,
            x: (t) => x(t) + 0.67,
            y: (t) => y(t) + 0.21,
            width: 4.33,
            opacity: 0.82,
            depth: -0.1,
          }),
        ];
      },
    },
    finishSolo('lantern-vow', 'Lit a guiding lantern'),
  ],
};
