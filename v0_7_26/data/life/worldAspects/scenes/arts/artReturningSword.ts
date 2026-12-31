import type { AnimationType } from '../../../../../types/entityImage';
import type { WorldScene } from '../../../../../types/worldScene';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { steelSprite } from '../../../../vfx/sprites/steel';
import { finishSolo, solo } from '../shared/activities';
import { equipment } from '../shared/equipment';
import { envelope, peak, smoothStep } from '../shared/motion';
import { actor, effect } from '../shared/segments';

export const artReturningSwordScene: WorldScene = {
  id: 'art-returning-sword',
  inputs: solo('art-returning-sword', ['explore', 'patrol'], ['enlightenment', 'tempering']),
  steps: [
    {
      kind: 'animation',
      activity: 'Recalling a flying blade',
      duration: 6.4,
      reach: 5,
      tracks({ participants: { traveller: person } }) {
        const draw = peak(0.35, 1.18, 1.64);
        const throwBlade = peak(1.2, 1.62, 2.48);
        const catchBlade = peak(4.41, 4.78, 5.56);
        const x = (t: number) => -0.52 * draw(t) + 0.69 * throwBlade(t) - 0.37 * catchBlade(t);
        const pose = (t: number): AnimationType =>
          t < 0.32 || t > 5.94 ? 'idle' : throwBlade(t) > 0.4 ? 'offensive' : 'support';
        const flight = smoothStep(1.5, 4.65);
        const arc = (t: number) => Math.sin(Math.PI * flight(t));
        const bx = (t: number) => 1.07 + x(t) + 2.38 * arc(t);
        const by = (t: number) =>
          -1.67 - arc(t) * (1.24 - 2.05 * Math.cos(Math.PI * flight(t))) + 0.42 * catchBlade(t);
        const angle = (t: number) =>
          -Math.PI - draw(t) * 0.72 + 2 * Math.PI * flight(t) + 0.44 * arc(t);
        const held = envelope(0.32, 0.82, 5.25, 5.98);
        return [
          actor({ pose, x, y: 0, lean: (t) => x(t) * 0.19, crouch: (t) => catchBlade(t) * 0.36 }),
          {
            kind: 'sprite',
            image: equipment.sword(person),
            x: bx,
            y: by,
            width: 2.25,
            rotation: angle,
            opacity: held,
          },
          effect(steelSprite, { start: 1.23, duration: 0.96, x: 2.44, y: -1.75, width: 4.82 }),
          effect(steelSprite, {
            start: 3.27,
            duration: 1.06,
            x: 2.58,
            y: -3.24,
            width: 4.45,
            facing: 'backward',
          }),
          effect(goldburstSprite, { start: 4.51, duration: 0.83, x: 0.7, y: -1.43, width: 2.95 }),
        ];
      },
    },
    finishSolo('art-returning-sword', 'Recalled a flying blade'),
  ],
};
