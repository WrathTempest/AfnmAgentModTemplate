import type { WorldScene } from '../../../../../types/worldScene';
import { monsoonGeyser } from '../../../../vfx/materials/monsoon-geyser';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { silkKnotSprite } from '../../../../vfx/sprites/silk-knot';
import * as callings from '../shared/callings';
import { envelope, mix, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, cord, echo, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const soulSutureScene: WorldScene = {
  id: 'stitchwork-soul-suture',
  inputs: traveller([callings.seeker, callings.healer, callings.sword], signs.mastery),
  steps: [
    {
      kind: 'animation',
      activity: 'Rejoining a loose strand of the soul',
      duration: 7.95,
      reach: 3.9,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.mastery(person);
        const part = smoothStep(0.49, 2.14);
        const fuse = smoothStep(3.17, 5.35);
        const split = (t: number) => part(t) - fuse(t);
        const rise = envelope(4.43, 5.71, 6.31, 7.55);
        const x = (t: number) => -0.79 * split(t);
        const y = (t: number) => -1.45 - 2.35 * rise(t);
        return [
          actor({
            pose: (t) => supportPose(t, 0.38, 7.47),
            x,
            y: 0,
            lift: (t) => 2.35 * rise(t),
            lean: (t) => -0.2 * split(t),
            crouch: (t) => 0.47 * split(t),
          }),
          echo({
            pose: 'support',
            x: (t) => 2.63 * split(t),
            y: 0,
            opacity: (t) => split(t) * (resonant ? 0.81 : 0.53),
            facing: 'backward',
            lift: (t) => 0.67 * split(t),
          }),
          cord({
            fromX: x,
            fromY: y,
            toX: (t) => 2.63 * split(t),
            toY: (t) => y(t) - 0.67 * split(t),
            opacity: split,
          }),
          {
            kind: 'sprite',
            image: props.fateNeedle,
            x: (t) => mix(x(t), 2.63 * split(t), 0.5 + 0.5 * Math.sin(5 * Math.PI * fuse(t))),
            y: (t) => y(t) - 0.44 * split(t),
            width: (t) => 1.49 * split(t),
            rotation: (t) => -Math.PI * fuse(t),
          },
          effect(silkKnotSprite, { start: 3.88, duration: 1.93, x: 0.57, y: -1.98, width: 5.3 }),
          effect(monsoonGeyser, {
            start: 4.93,
            duration: 2.04,
            x: 0,
            y: -2.39,
            width: 4.84,
            opacity: 0.84,
            depth: -0.1,
          }),
          effect(goldburstSprite, { start: 5.37, duration: 1.49, x: 0, y, width: 5.07 }),
        ];
      },
    },
    complete(outcomes.breakthrough, 'Joined two streams of qi and broke through'),
  ],
};
