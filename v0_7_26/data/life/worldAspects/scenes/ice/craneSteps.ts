import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { frostSprite } from '../../../../vfx/sprites/frost';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { windSprite } from '../../../../vfx/sprites/wind';
import * as callings from '../shared/callings';
import { arc, ease, envelope, pulse, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const craneStepsScene: WorldScene = {
  id: 'ice-crane-steps',
  inputs: traveller(
    [callings.seeker, callings.sword, callings.scribe],
    signs.manual,
    clue('ice-crane-steps', signs.manual, (person) => person.item === 'book'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Climbing steps of frozen qi',
      duration: 7.72,
      reach: 4.6,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.manual(person);
        const leave = smoothStep(5.11, 6.76);
        const first = smoothStep(1.37, 2.21);
        const second = smoothStep(2.28, 3.12);
        const third = smoothStep(3.19, 4.03);
        const x = (t: number) => 1.16 * first(t) + 1.16 * second(t) + 1.16 * third(t);
        const up = (t: number) => 1.09 * first(t) + 1.09 * second(t) + 1.09 * third(t);
        const kick = (t: number) => arc(first(t)) + arc(second(t)) + arc(third(t));
        const lift = (t: number) =>
          (up(t) + 0.65 * kick(t)) * (1 - leave(t)) + 1.39 * arc(leave(t));
        return [
          {
            kind: 'sprite',
            image: props.manual,
            x: 0.82,
            y: -1.54,
            width: 1.38,
            rotation: -0.36,
            opacity: envelope(0.17, 0.52, 0.98, 1.51),
          },
          ...[1, 2, 3].flatMap((i): WorldSceneTrack[] => {
            const at = 0.46 + 0.91 * i;
            const shine = (t: number) =>
              ease(t, at - 0.25, at + 0.36) - ease(t, 4.75 + i * 0.31, 5.4 + i * 0.31);
            return [
              {
                kind: 'sprite',
                image: props.gem,
                x: 1.16 * i,
                y: 0.41 - i * 1.09,
                width: 1.14,
                rotation: 0.43,
                opacity: shine,
                depth: -0.18,
              },
              effect(frostSprite, {
                start: at + 0.45,
                duration: 0.86,
                x: i * 1.16,
                y: -1.09 * i,
                width: 2.66,
              }),
            ];
          }),
          actor({
            pose: (t) => (kick(t) > 0.6 ? 'offensive' : supportPose(t, 0.37, 7.08)),
            x: (t) => x(t) * (1 - leave(t)),
            y: 0,
            lift,
            lean: (t) => 0.14 * kick(t) - 0.12 * arc(leave(t)),
            facing: (t) => (t > 5.07 && t < 6.73 ? 'backward' : 'forward'),
            crouch: (t) => 0.31 * pulse(t, 6.45, 6.78, 7.24),
          }),
          effect(goldburstSprite, {
            start: 4.03,
            duration: 1.54,
            x: 3.46,
            y: -4.83,
            width: resonant ? 5.66 : 3.84,
          }),
          effect(windSprite, {
            start: 6.33,
            duration: 1.31,
            x: 0,
            y: -0.34,
            width: 4.47,
            facing: 'backward',
          }),
        ];
      },
    },
    complete(outcomes.breakthrough, 'Mastered the crane step above the ice'),
  ],
};
