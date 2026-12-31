import type { AnimationType } from '../../../../../types/entityImage';
import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import { windSprite } from '../../../../vfx/sprites/wind';
import { finishSolo, solo } from '../shared/activities';
import { equipment } from '../shared/equipment';
import { arc, ease, envelope, mix, peak, pulse, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const discoverNestScene: WorldScene = {
  id: 'discover-nest',
  inputs: solo('discover-nest', ['explore', 'patrol', 'transport']),
  steps: [
    {
      kind: 'animation',
      activity: 'Searching a nest',
      duration: 7.6,
      reach: 3.5,
      tracks({ participants: { traveller: person } }) {
        const startle = peak(0.73, 1.32, 2.16);
        const part = smoothStep(1.97, 3.34);
        const bend = envelope(2.11, 3.42, 4.27, 5.38);
        const take = smoothStep(4.49, 5.77);
        const clear = (t: number) => 1 - ease(t, 5.32, 6.59);
        const x = 2.12;
        const shake = (t: number) =>
          Math.sin(24 * t) * (0.13 * startle(t) + 0.1 * pulse(t, 3.37, 3.79, 4.29));
        const pose = (t: number): AnimationType =>
          startle(t) > 0.38 ? 'hit' : supportPose(t, 1.73, 7.04);
        return [
          actor({
            pose,
            x: (t) => 0.83 * bend(t) - 0.43 * startle(t),
            y: 0,
            lean: (t) => 0.19 * bend(t) - 0.16 * startle(t),
            crouch: (t) => 0.54 * bend(t),
          }),
          { kind: 'shadow', x, y: 0, width: 2.86, opacity: (t) => clear(t) * 0.48 },
          {
            kind: 'sprite',
            image: props.basket,
            x,
            y: -0.52,
            width: 2.16,
            opacity: clear,
            depth: -0.17,
          },
          {
            kind: 'sprite',
            image: props.egg,
            x: (t) => mix(x, 0.73, take(t)) + shake(t),
            y: (t) => -0.95 - 0.46 * take(t) - 0.76 * arc(take(t)),
            width: 1.29,
            rotation: (t) => shake(t) * 2 - 0.26 * take(t),
            opacity: (t) => 1 - ease(t, 6.7, 7.45),
          },
          ...[-1, 1].flatMap((side): WorldSceneTrack[] => {
            const angle = (t: number) => side * (0.29 + 0.93 * part(t)) + shake(t);
            return [
              {
                kind: 'sprite',
                image: equipment.herb(person),
                x: (t) => x + side * (0.36 + 0.72 * part(t)),
                y: (t) => -0.92 + 0.43 * part(t),
                width: 1.36,
                rotation: angle,
                opacity: clear,
                depth: 0.28,
              },
            ];
          }),
          effect(windSprite, { start: 0.7, duration: 1.16, x, y: -1.07, width: 3.7 }),
          effect(goldburstSprite, { start: 2.93, duration: 1.18, x, y: -1.17, width: 3.46 }),
          effect(supportQiSprite, {
            start: 5.07,
            duration: 1.83,
            x: 0.62,
            y: -1.55,
            width: 3.48,
            opacity: 0.92,
            depth: -0.1,
          }),
        ];
      },
    },
    finishSolo('discover-nest', 'Found a beast egg', (p) => {
      p.item = 'egg';
    }),
  ],
};
