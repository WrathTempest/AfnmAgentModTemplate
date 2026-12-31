import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { windSprite } from '../../../../vfx/sprites/wind';
import * as callings from '../shared/callings';
import { arc, ease, envelope, pulse, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, echo, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const fireWalkScene: WorldScene = {
  id: 'ember-fire-walk',
  inputs: traveller(
    [callings.courier, callings.sword, callings.seeker],
    signs.mastery,
    clue('ember-fire-walk', signs.mastery, (person) => person.item === 'tally'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Testing a path across hot ash',
      duration: 7.2,
      reach: 5.12,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.mastery(person);
        const cross = smoothStep(1.77, 4.31);
        const returning = smoothStep(4.89, 6.68);
        const x = (t: number) => 4.11 * (cross(t) - returning(t));
        const tread = (t: number) => Math.abs(Math.sin(3 * Math.PI * cross(t)));
        const lift = (t: number) => 0.64 * tread(t) + 1.91 * arc(returning(t));
        return [
          actor({
            pose: (t) => (lift(t) > 0.19 ? 'offensive' : supportPose(t, 0.37, 6.58)),
            x,
            y: 0,
            lift,
            lean: (t) => 0.24 * arc(cross(t)) - 0.19 * arc(returning(t)),
            facing: (t) => (t > 4.88 && t < 6.62 ? 'backward' : 'forward'),
            crouch: (t) => 0.41 * pulse(t, 1.04, 1.67, 2.33),
          }),
          {
            kind: 'sprite',
            image: props.tally,
            x: 0.74,
            y: -1.56,
            width: 0.97,
            rotation: 0.19,
            opacity: envelope(0.33, 0.72, 1.33, 1.83),
          },
          ...[0, 1, 2].flatMap((i): WorldSceneTrack[] => {
            const at = 1.93 + 0.59 * i;
            const px = 0.77 + i * 1.23;
            return [
              {
                kind: 'sprite',
                image: props.cracks,
                x: px,
                y: -0.46,
                width: 1.41 + 0.23 * i,
                rotation: 1.49 * i,
                opacity: (t) =>
                  ease(t, 0.39 + 0.24 * i, 1.24 + 0.24 * i) -
                  ease(t, 4.09 + i * 0.36, 4.84 + i * 0.36),
                depth: -0.27,
              },
              effect(cinderHitSprite, {
                start: at - 0.72,
                duration: 2.28,
                x: px,
                y: -0.96,
                width: 2.36,
                depth: -0.13,
              }),
              ...include(
                resonant,
                echo({
                  pose: 'support',
                  x: px,
                  y: -0.17,
                  opacity: (t) => 0.45 * arc(ease(t, at, at + 1.05)),
                }),
              ),
            ];
          }),
          effect(windSprite, {
            start: 4.81,
            duration: 1.81,
            x: (t) => x(t) + 0.57,
            y: (t) => -0.26 - lift(t),
            width: 4.26,
            facing: 'backward',
          }),
        ];
      },
    },
    complete(outcomes.insight, 'Learned to cross hot ash on a single breath'),
  ],
};
