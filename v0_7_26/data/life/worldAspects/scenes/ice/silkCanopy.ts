import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import * as callings from '../shared/callings';
import { arc, ease, envelope, pulse, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const silkCanopyScene: WorldScene = {
  id: 'ice-silk-canopy',
  inputs: traveller(
    [callings.warden, callings.scribe, callings.courier],
    signs.ward,
    clue('ice-silk-canopy', signs.ward, (person) => person.item === 'knot'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Stretching a silk ward against the hail',
      duration: 7.05,
      reach: 3.7,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.ward(person);
        const raise = envelope(0.55, 1.97, 5.45, 6.62);
        const hit = (t: number) =>
          pulse(t, 2.06, 2.45, 2.83) + pulse(t, 3.11, 3.54, 3.87) + pulse(t, 4.21, 4.59, 5.26);
        return [
          actor({
            pose: (t) => (hit(t) > 0.5 ? 'offensive' : raise(t) > 0.06 ? 'support' : 'idle'),
            x: 0,
            y: 0,
            lean: (t) => -0.11 * raise(t),
            crouch: (t) => 0.49 * hit(t),
          }),
          {
            kind: 'sprite',
            image: props.fateKnot,
            x: (t) => 0.7 * (1 - raise(t)),
            y: (t) => -1.37 - 2.16 * raise(t) + 0.41 * hit(t),
            width: 1.01,
            opacity: (t) => 1 - hit(t) * 0.5,
          },
          {
            kind: 'sprite',
            image: props.fateWard,
            x: 0,
            y: (t) => -1.92 + hit(t) * 0.31,
            width: (t) => 4.36 * raise(t),
            opacity: raise,
            depth: -0.17,
          },
          ...[0, 1, 2].flatMap((i): WorldSceneTrack[] => {
            const at = 1.51 + i * 1.07;
            const u = smoothStep(at, at + 0.86);
            const bounce = smoothStep(at + 0.84, at + 1.83);
            const x = (t: number) => (i % 2 ? -1 : 1) * (0.63 + 2.28 * bounce(t));
            return [
              {
                kind: 'sprite',
                image: props.iceShard,
                x,
                y: (t) => -6.46 + 3.05 * u(t) + 2.99 * bounce(t) - 1.48 * arc(bounce(t)),
                width: 1.21,
                rotation: (t) => 1.06 * u(t) + 2.9 * bounce(t),
                opacity: (t) => ease(t, at, at + 0.29) - bounce(t),
              },
              effect(prismHitSprite, {
                start: at + 0.69,
                duration: 0.91,
                x,
                y: -3.52,
                width: 2.87,
              }),
            ];
          }),
          ...include(
            resonant,
            effect(supportCloudSprite, {
              start: 4.31,
              duration: 2.09,
              x: 0,
              y: -2,
              width: 5.97,
              opacity: 0.84,
            }),
          ),
        ];
      },
    },
    complete(outcomes.ward, 'Kept the hail from a mountain pass'),
  ],
};
