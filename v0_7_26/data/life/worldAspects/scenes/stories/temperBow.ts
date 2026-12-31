import type { AnimationType } from '../../../../../types/entityImage';
import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { frostSprite } from '../../../../vfx/sprites/frost';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { qiAttackSprite } from '../../../../vfx/sprites/qi-attack';
import { finishSolo, solo } from '../shared/activities';
import { arc, ease, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const temperBowScene: WorldScene = {
  id: 'temper-bow',
  inputs: solo('temper-bow', ['explore', 'patrol', 'transport']),
  steps: [
    {
      kind: 'animation',
      activity: 'Tempering arrows',
      duration: 7.4,
      reach: 4,
      tracks() {
        const kneel = peak(0.51, 1.47, 2.47);
        const charge = smoothStep(2.4, 3.94);
        const pack = smoothStep(5.74, 6.82);
        const thrust = peak(3.83, 4.45, 5.4);
        const pose = (t: number): AnimationType =>
          thrust(t) > 0.37 ? 'offensive' : supportPose(t, 0.35, 6.83);
        const box = (t: number) => 1 - ease(t, 6.54, 7.3);
        return [
          actor({
            pose,
            x: (t) => 0.48 * kneel(t) + 0.69 * thrust(t),
            y: 0,
            lean: (t) => 0.26 * kneel(t) + 0.17 * thrust(t),
            crouch: (t) => 0.54 * kneel(t) + 0.47 * arc(pack(t)),
          }),
          { kind: 'shadow', x: 1.74, y: 0, width: 2.51, opacity: (t) => 0.47 * box(t) },
          {
            kind: 'sprite',
            image: props.box,
            x: 1.74,
            y: -0.67,
            width: 2.28,
            opacity: box,
            depth: -0.24,
          },
          {
            kind: 'sprite',
            image: props.gem,
            x: 1.82,
            y: (t) => -0.81 - 1.68 * ease(t, 1.08, 2.29),
            width: (t) => 1.14 * (1 - charge(t)),
            rotation: (t) => t,
            depth: 0.29,
          },
          ...[-1, 0, 1].flatMap((i): WorldSceneTrack[] => {
            const lift = smoothStep(0.95 + i * 0.21, 2.54 + i * 0.21);
            const spread = (t: number) => lift(t) * (1 - pack(t));
            const x = (t: number) => 1.69 + (0.39 + 0.46 * i) * spread(t) + thrust(t) * 0.68;
            const y = (t: number) => -0.71 - (1.69 - 0.74 * i) * spread(t) - 0.5 * arc(lift(t));
            const angle = (t: number) =>
              -2.53 - 0.38 * spread(t) + 0.16 * i * spread(t) + 0.44 * thrust(t);
            return [
              {
                kind: 'sprite',
                image: props.arrow,
                x,
                y,
                width: 1.98,
                rotation: angle,
                opacity: spread,
                depth: 0.15,
              },
              {
                kind: 'effect',
                sheet: goldburstSprite,
                phase: (t) => (t - 2.89 - i * 0.36) / 1.25,
                x: (t) => x(t) + 0.68,
                y: (t) => y(t) - 0.57,
                width: 2.74,
              },
            ];
          }),
          effect(frostSprite, {
            start: 2.14,
            duration: 1.77,
            x: 1.82,
            y: -2.5,
            width: 4.3,
            depth: -0.1,
          }),
          effect(qiAttackSprite, {
            start: 3.89,
            duration: 1.48,
            x: 2.51,
            y: -2.14,
            width: 4.89,
            opacity: 0.83,
            depth: -0.14,
          }),
        ];
      },
    },
    finishSolo('temper-bow', 'Tempered a set of arrows', (p) => {
      p.item = 'arrow';
      p.state.itemSeed = p.seed;
    }),
  ],
};
