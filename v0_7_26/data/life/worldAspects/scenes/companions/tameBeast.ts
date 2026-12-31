import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { silkKnotSprite } from '../../../../vfx/sprites/silk-knot';
import { companion, finishSolo, solo } from '../shared/activities';
import { arc, ease, envelope, peak, pulse, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const tameBeastScene: WorldScene = {
  id: 'tame-beast',
  inputs: solo('tame-beast', ['explore', 'patrol', 'transport']),
  steps: [
    {
      kind: 'animation',
      activity: 'Taming a young beast',
      duration: 7.6,
      reach: 4.5,
      tracks({ participants: { traveller: person } }) {
        const stray = smoothStep(0.16, 1.81);
        const bell = envelope(1.24, 1.99, 3.65, 4.33);
        const ring = (t: number) => pulse(t, 1.68, 2.08, 2.52) + pulse(t, 2.64, 2.95, 3.53);
        const recall = smoothStep(3.1, 4.44);
        const tie = smoothStep(4.18, 5.43);
        const bow = peak(3.68, 4.98, 6.08);
        const leap = (t: number) => arc(ease(t, 5.52, 6.33));
        const bx = (t: number) => 3.86 - recall(t) * 2.3;
        return [
          actor({
            pose: (t) => supportPose(t, 1.21, 6.15),
            x: (t) => 0.41 * bow(t),
            y: 0,
            lean: (t) => 0.21 * bow(t) + 0.08 * ring(t),
            crouch: (t) => 0.56 * bow(t),
          }),
          {
            kind: 'sprite',
            image: props.bell,
            x: (t) => 0.72 + bell(t) * 0.53,
            y: (t) => -1.48 - 0.61 * bell(t) - 0.28 * ring(t),
            width: 1.15,
            rotation: (t) => 0.66 * ring(t) - 0.28,
            opacity: bell,
          },
          ...[1.81, 2.76].flatMap((at): WorldSceneTrack[] => {
            const u = (t: number) => (t - at) / 0.91;
            return [
              {
                kind: 'effect',
                sheet: goldburstSprite,
                phase: u,
                x: (t) => 1.33 + u(t),
                y: -2.13,
                width: (t) => 2.58 + u(t) * 1.58,
              },
            ];
          }),
          companion(person, {
            arrive: stray,
            leave: smoothStep(6.48, 7.49),
            x: bx,
            growth: tie,
            facing: (t) => ((t < 2.1 ? 1 : -1) > 0 ? 'forward' : 'backward'),
            lift: (t) => 0.32 * ring(t) + 0.34 * arc(recall(t)) + 0.87 * leap(t),
            lean: (t) => 0.18 * bow(t),
            active: (t) => leap(t) > 0.29,
          }),
          {
            kind: 'sprite',
            image: props.fateKnot,
            x: (t) => 0.77 + 0.73 * tie(t),
            y: (t) => -1.63 + 0.81 * tie(t),
            width: 0.91,
            rotation: (t) => -0.36 * arc(tie(t)),
            opacity: (t) => ease(t, 3.85, 4.29) * (1 - tie(t)),
            depth: 0.31,
          },
          effect(silkKnotSprite, {
            start: 4.55,
            duration: 1.54,
            x: bx,
            y: -0.91,
            width: 2.65,
            opacity: 0.95,
            depth: 0.05,
          }),
        ];
      },
    },
    finishSolo('tame-beast', 'Won a beast’s trust', (p) => {
      p.state.growth = 1;
    }),
  ],
};
