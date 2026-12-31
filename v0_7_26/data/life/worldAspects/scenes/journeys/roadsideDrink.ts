import type { WorldScene } from '../../../../../types/worldScene';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import { finishSolo, solo } from '../shared/activities';
import { fadeWindow } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';

export const roadsideDrinkScene: WorldScene = {
  id: 'roadside-drink',
  inputs: solo('roadside-drink', ['transport', 'explore', 'patrol']),
  steps: [
    {
      kind: 'animation',
      activity: 'Stopping for a drink',
      duration: 6.8,
      reach: 2,
      tracks() {
        const rest = (t: number) => fadeWindow(t, 0.53, 6.15, 0.68);
        const sip = (t: number) => fadeWindow(t, 1.5, 4.94, 0.7);
        const gulp = (t: number) => sip(t) * (0.5 + 0.5 * Math.sin(t * 8));
        const lift = (t: number) => sip(t) + gulp(t) * 0.08;
        const tilt = (t: number) => lift(t) * 1.85;
        return [
          actor({
            pose: (t) => (rest(t) > 0.15 ? 'support' : 'idle'),
            x: 0,
            y: 0,
            lean: (t) => 0.12 * rest(t) - 0.31 * lift(t),
            crouch: (t) => 0.48 * rest(t),
          }),
          {
            kind: 'sprite',
            image: props.gourd,
            x: (t) => 0.83 - lift(t) * 0.3,
            y: (t) => -0.59 - lift(t) * 1.45,
            width: 1.14,
            rotation: (t) => -tilt(t),
            opacity: rest,
          },
          {
            kind: 'shadow',
            x: 0.83,
            y: 0,
            width: 1.44,
            opacity: (t) => rest(t) * (1 - sip(t)) * 0.44,
          },
          effect(supportQiSprite, {
            start: 3.95,
            duration: 2.14,
            x: 0,
            y: -1.45,
            width: 5.3,
            opacity: 0.87,
            depth: -0.1,
          }),
        ];
      },
    },
    finishSolo('roadside-drink', 'Stopped for a drink'),
  ],
};
