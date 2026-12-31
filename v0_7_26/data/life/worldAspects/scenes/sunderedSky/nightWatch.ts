import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { stormburstSprite } from '../../../../vfx/sprites/stormburst';
import { windSprite } from '../../../../vfx/sprites/wind';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, beats, envelope, mix, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, echo, effect } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const nightWatchScene: WorldScene = {
  id: 'sunderedSky-night-watch',
  inputs: traveller(
    [callings.warden, callings.courier, callings.seeker],
    signs.friend,
    clue('sunderedSky-night-watch', signs.friend, (person) => person.item === 'lantern'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Guiding a patrol through a rift',
      duration: 7.48,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.friend(person);
        const lift = envelope(0.31, 1.68, 5.74, 6.94);
        const path = envelope(1.09, 2.35, 5.44, 6.35);
        const signal = beats([1.31, 2.17, 3.04], [4.08, 4.89, 5.79]);
        return [
          actor({
            pose: (t) => (signal(t) > 0.34 ? 'offensive' : lift(t) > 0.04 ? 'support' : 'idle'),
            x: (t) => -0.46 * lift(t),
            y: 0,
            lean: (t) => -0.17 * lift(t) + 0.21 * signal(t),
          }),
          {
            kind: 'sprite',
            image: props.lantern,
            x: (t) => 0.81 + 0.42 * signal(t),
            y: (t) => -1.36 - 2.21 * lift(t),
            width: 1.02,
            rotation: (t) => 0.23 * signal(t),
          },
          {
            kind: 'sprite',
            image: props.tornSeam,
            x: 3.41,
            y: -2.36,
            width: (t) => 0.81 * path(t),
            rotation: 0.08,
            depth: -0.2,
          },
          ...[0, 1, 2].flatMap((i): WorldSceneTrack[] => {
            const u = smoothStep(1.96 + 0.79 * i, 4.26 + 0.79 * i);
            return [
              echo({
                pose: 'idle',
                x: (t) => mix(3.39, -1.88, u(t)),
                y: -0.28,
                opacity: (t) => arc(u(t)) * (resonant ? 0.84 : 0.62),
                facing: 'backward',
                lift: (t) => 0.74 + 1.58 * arc(u(t)),
              }),
              {
                kind: 'sprite',
                image: equipment.sword(person),
                x: (t) => mix(3.39, -1.88, u(t)),
                y: (t) => -1.03 - 1.58 * arc(u(t)),
                width: 1.85,
                rotation: 0.79,
                opacity: (t) => arc(u(t)) * 0.77,
                depth: -0.29,
              },
            ];
          }),
          effect(stormburstSprite, { start: 1.29, duration: 1.49, x: 3.42, y: -2.26, width: 3.68 }),
          effect(windSprite, {
            start: 4.85,
            duration: 1.51,
            x: 0.48,
            y: -2.33,
            width: 5.17,
            facing: 'backward',
          }),
        ];
      },
    },
    complete(outcomes.insight, 'Learned the patrol route between the shelves'),
  ],
};
