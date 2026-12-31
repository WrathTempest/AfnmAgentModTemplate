import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { frostSprite } from '../../../../vfx/sprites/frost';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { steelSprite } from '../../../../vfx/sprites/steel';
import { bond, finishBond, partners } from '../shared/activities';
import { equipment } from '../shared/equipment';
import { arc, peak, pulse, smoothStep, windowed } from '../shared/motion';
import { props } from '../shared/props';
import { effect, supportPose } from '../shared/segments';

export const mendBladeScene: WorldScene = {
  id: 'mend-blade',
  inputs: bond('mend-blade', (a, b) => a.calling.id === 'smith' && b.tags.has('broken')),
  steps: [
    {
      kind: 'animation',
      activity: 'Reforging a damaged blade',
      duration: 8.6,
      tracks({ participants: { traveller: person, partner } }) {
        const set = smoothStep(0.43, 1.66);
        const take = smoothStep(5.36, 6.59);
        const work = (t: number) => set(t) - take(t);
        const step = windowed(0.74, 5.95, 0.92);
        const wind = (t: number) => pulse(t, 1.53, 2.25, 2.68) + pulse(t, 2.9, 3.56, 3.93);
        const hit = (t: number) => pulse(t, 2.29, 2.68, 3.17) + pulse(t, 3.59, 3.93, 4.68);
        const test = peak(6.55, 7.21, 7.91);
        const loan = (t: number) => arc(set(t)) + arc(take(t));
        const x = (t: number) => 0.92 * step(t) + 0.27 * hit(t);
        const angle = (t: number) => 1.12 - wind(t) * 1.37 + hit(t) * 1.43;
        return [
          partners({
            role: 'traveller',
            pose: (t) => (hit(t) > 0.42 ? 'offensive' : step(t) ? 'support' : 'idle'),
            x,
            y: 0,
            lean: (t) => hit(t) * 0.21 - wind(t) * 0.26,
            crouch: (t) => 0.36 * hit(t),
          }),
          partners({
            role: 'partner',
            pose: (t) => (test(t) > 0.48 ? 'offensive' : supportPose(t, 0.3, 8.03)),
            x: (t) => -0.78 * loan(t) - 0.47 * test(t),
            y: 0,
            lean: (t) => -0.22 * loan(t) + test(t) * 0.12,
            facing: 'backward',
            crouch: (t) => 0.42 * loan(t),
          }),
          { kind: 'shadow', x: 0, y: 0, width: 2.4, opacity: (t) => 0.5 * work(t) },
          {
            kind: 'sprite',
            image: props.ledge,
            x: 0,
            y: -0.57,
            width: 1.69,
            opacity: work,
            depth: -0.16,
          },
          {
            kind: 'sprite',
            image: equipment.sword(partner),
            x: (t) => 1.42 * (1 - work(t)) - 0.59 * test(t),
            y: (t) => -2 + 0.65 * work(t) - 0.48 * loan(t) - test(t),
            width: 2.42,
            rotation: (t) => 0.78 * work(t) + test(t) * 1.53,
            opacity: windowed(0.12, 8.22),
          },
          {
            kind: 'sprite',
            image: props.cracks,
            x: (t) => 1.42 * (1 - work(t)),
            y: (t) => -2 + 0.65 * work(t) - 0.48 * loan(t),
            width: 1.19,
            opacity: windowed(0.27, 4.26),
            depth: 0.16,
          },
          {
            kind: 'sprite',
            image: equipment.hammer(person),
            x: (t) => x(t) - 1.89 - 0.53 * Math.cos(angle(t) + 0.78),
            y: (t) => -1.62 - 0.53 * Math.sin(angle(t) + 0.78),
            width: 1.67,
            rotation: angle,
            opacity: windowed(1.28, 4.67),
            depth: 0.24,
          },
          ...[2.54, 3.81].flatMap((at): WorldSceneTrack[] => {
            return [
              effect(goldburstSprite, { start: at, duration: 0.91, x: 0, y: -1.46, width: 3.43 }),
              effect(cinderHitSprite, {
                start: at,
                duration: 1.19,
                x: 0,
                y: -1.96,
                width: 3.55,
                opacity: 0.9,
                depth: 0.06,
              }),
            ];
          }),
          effect(frostSprite, { start: 4.38, duration: 1.37, x: 0, y: -1.86, width: 4.39 }),
          effect(steelSprite, {
            start: 6.75,
            duration: 1.13,
            x: 0.58,
            y: -3.3,
            width: 5.43,
            facing: 'backward',
          }),
        ];
      },
    },
    finishBond(['Repaired a blade for', 'Had a blade repaired by'], (a, b) => {
      b.tags.add('friend');
      b.state.friend = a.seed;
      b.tags.delete('broken');
      b.tags.add('blade');
      b.plan = ['art-returning-sword', 'trial'];
    }),
  ],
};
