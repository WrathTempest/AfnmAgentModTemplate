import type { AnimationType } from '../../../../../types/entityImage';
import type { WorldScene } from '../../../../../types/worldScene';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { silkKnotSprite } from '../../../../vfx/sprites/silk-knot';
import { windSprite } from '../../../../vfx/sprites/wind';
import { finishSolo, solo } from '../shared/activities';
import { equipment } from '../shared/equipment';
import { arc, ease, envelope, mix, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const swordOathScene: WorldScene = {
  id: 'sword-oath',
  inputs: solo('sword-oath', ['explore', 'patrol', 'transport']),
  steps: [
    {
      kind: 'animation',
      activity: 'Swearing a sword oath',
      duration: 7.25,
      reach: 3.8,
      tracks({ participants: { traveller: person } }) {
        const plant = smoothStep(0.41, 1.26);
        const bow = peak(1.52, 2.27, 3.14);
        const pull = smoothStep(3.75, 4.63);
        const point = envelope(4.94, 5.43, 6.15, 6.98);
        const x = (t: number) =>
          0.34 * plant(t) * (1 - pull(t)) - 0.49 * arc(pull(t)) + point(t) * 0.75;
        const pose = (t: number): AnimationType =>
          point(t) > 0.43 ? 'offensive' : supportPose(t, 0.25, 6.91);
        const sx = (t: number) => mix(0.71, 1.48, plant(t)) - 0.44 * pull(t) + 1.2 * point(t);
        const sy = (t: number) =>
          -2.11 + 0.46 * plant(t) - 0.62 * pull(t) - 1.11 * arc(pull(t)) + 0.72 * point(t);
        const angle = (t: number) => -0.52 - 0.27 * plant(t) - Math.PI * pull(t) + 1.57 * point(t);
        const knot = smoothStep(1.87, 2.86);
        const handle = (t: number) => angle(t) - Math.PI / 4;
        return [
          actor({
            pose,
            x,
            y: 0,
            lean: (t) => 0.32 * bow(t) - 0.21 * arc(pull(t)) + 0.13 * point(t),
            crouch: (t) => 0.59 * bow(t),
          }),
          {
            kind: 'shadow',
            x: 1.48,
            y: 0,
            width: 1.24,
            opacity: (t) => 0.42 * plant(t) * (1 - pull(t)),
          },
          {
            kind: 'sprite',
            image: equipment.sword(person),
            x: sx,
            y: sy,
            width: 2.42,
            rotation: angle,
            opacity: (t) => 1 - ease(t, 6.76, 7.22),
          },
          effect(windSprite, { start: 1.04, duration: 0.99, x: 1.48, y: -0.44, width: 2.96 }),
          {
            kind: 'sprite',
            image: props.fateKnot,
            x: (t) => sx(t) + Math.cos(handle(t)) * 0.88,
            y: (t) => sy(t) + Math.sin(handle(t)) * 0.88 + 0.46,
            width: (t) => 0.91 * knot(t),
            rotation: (t) => -0.53 * arc(pull(t)) - 0.45 * point(t),
            opacity: (t) => 1 - ease(t, 6.76, 7.22),
            depth: 0.23,
          },
          effect(silkKnotSprite, {
            start: 2.32,
            duration: 1.73,
            x: 1.51,
            y: -1.87,
            width: 3.37,
            opacity: 0.88,
            depth: -0.12,
          }),
          effect(goldburstSprite, { start: 4.15, duration: 0.86, x: sx, y: sy, width: 3.78 }),
          effect(windSprite, { start: 5.13, duration: 1.16, x: 2.74, y: -1.41, width: 4.02 }),
        ];
      },
    },
    finishSolo('sword-oath', 'Swore a sword oath'),
  ],
};
