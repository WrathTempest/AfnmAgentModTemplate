import type { WorldScene } from '../../../../../types/worldScene';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { windSprite } from '../../../../vfx/sprites/wind';
import { bond, finishBond, partners, tie } from '../shared/activities';
import { arc, mix, peak, smoothStep, windowed } from '../shared/motion';
import { props } from '../shared/props';
import { effect, supportPose } from '../shared/segments';

export const passTorchScene: WorldScene = {
  id: 'pass-torch',
  inputs: bond('pass-torch', (a, b) => a.calling.id === 'scribe' && b.calling.id === 'seeker'),
  steps: [
    {
      kind: 'animation',
      activity: (role) =>
        role === 'traveller' ? 'Passing on the sacred flame' : 'Receiving the sacred flame',
      duration: 7.5,
      tracks() {
        const approach = windowed(0.77, 6.06, 1.34);
        const reach = windowed(1.37, 6.88, 1.47);
        const spark = peak(0.35, 1.22, 2.05);
        const pass = smoothStep(2.76, 4.25);
        const salute = peak(4.28, 5.24, 6.42);
        const high = peak(4.73, 5.91, 7.35);
        const x = (t: number) => mix(-1.61 + 1.09 * approach(t), 1.58 - 0.98 * reach(t), pass(t));
        const y = (t: number) => -1.48 - 0.43 * spark(t) - 0.64 * arc(pass(t)) - 1.22 * high(t);
        const lamp = windowed(0.24, 7.43);
        return [
          partners({
            role: 'traveller',
            pose: (t) => (spark(t) > 0.69 ? 'offensive' : supportPose(t, 0.31, 6.56)),
            x: (t) => 1.13 * approach(t),
            y: 0,
            lean: (t) => 0.13 * approach(t) + 0.37 * salute(t),
            crouch: (t) => 0.39 * salute(t),
          }),
          partners({
            role: 'partner',
            pose: (t) => (reach(t) || high(t) ? 'support' : 'idle'),
            x: (t) => -0.98 * reach(t),
            y: 0,
            lean: (t) => -0.19 * reach(t) + 0.13 * high(t),
            facing: 'backward',
            crouch: (t) => 0.25 * arc(pass(t)),
          }),
          { kind: 'shadow', x, y: 0, width: 1.8, opacity: (t) => 0.35 * lamp(t) },
          {
            kind: 'sprite',
            image: props.lantern,
            x,
            y,
            width: 1.47,
            rotation: (t) => 0.19 * Math.sin(t * 4),
            opacity: lamp,
            depth: 0.22,
          },
          effect(cinderHitSprite, {
            start: 0.72,
            duration: 1.43,
            x,
            y: (t) => y(t) - 0.74,
            width: 2.91,
            opacity: 0.84,
            depth: 0.1,
          }),
          effect(goldburstSprite, { start: 3.07, duration: 1.2, x, y, width: 3.41, opacity: 0.76 }),
          effect(windSprite, {
            start: 5.32,
            duration: 1.88,
            x,
            y: (t) => y(t) - 0.86,
            width: 4.22,
            facing: 'backward',
            opacity: 0.93,
            depth: -0.13,
          }),
        ];
      },
    },
    finishBond(['Passed the sacred flame to', 'Received the sacred flame from'], (a, b) => {
      tie(a, b, 'pilgrim');
      b.item = 'lantern';
      a.plan = ['incense-offering', 'art-bell-echo', 'meditate', 'breakthrough'];
      b.plan = ['lantern-vow', 'floating-lantern', 'breakthrough'];
    }),
  ],
};
