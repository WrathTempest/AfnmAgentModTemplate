import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import * as callings from '../shared/callings';
import { arc, ease, envelope, mix, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, echo, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const emptySeatScene: WorldScene = {
  id: 'sunderedSky-empty-seat',
  inputs: traveller([callings.seeker, callings.healer, callings.scribe], signs.grief),
  steps: [
    {
      kind: 'animation',
      activity: 'Honouring an empty seat in court',
      duration: 7.87,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.grief(person);
        const bow = envelope(0.47, 1.54, 4.31, 5.34);
        const pour = peak(1.42, 2.18, 3.24);
        const visit = envelope(2.31, 3.93, 4.58, 5.93);
        const take = smoothStep(5.63, 7.16);
        return [
          actor({
            pose: (t) => supportPose(t, 0.41, 7.26),
            x: (t) => 0.39 * bow(t),
            y: 0,
            lean: (t) => 0.33 * bow(t) + 0.1 * pour(t),
            crouch: (t) => 0.52 * bow(t),
          }),
          { kind: 'shadow', x: 2.62, y: 0, width: 2.19, opacity: (t) => 0.46 * (1 - take(t)) },
          {
            kind: 'sprite',
            image: props.ledge,
            x: 2.62,
            y: -0.64,
            width: 1.76,
            opacity: (t) => 1 - take(t),
            depth: -0.18,
          },
          {
            kind: 'sprite',
            image: props.cup,
            x: 1.83,
            y: -0.39,
            width: 0.95,
            opacity: bow,
            depth: 0.19,
          },
          {
            kind: 'sprite',
            image: props.jar,
            x: 1.17,
            y: (t) => -1.39 - 0.35 * pour(t),
            width: 0.92,
            rotation: (t) => 1.91 * pour(t),
            opacity: bow,
          },
          ...[0, 1, 2].map((i): WorldSceneTrack => {
            const u = smoothStep(1.97 + 0.23 * i, 2.45 + 0.23 * i);
            return {
              kind: 'sprite',
              image: props.dew,
              x: (t) => 1.67 + 0.13 * u(t),
              y: (t) => -1.64 + 0.96 * u(t) * u(t),
              width: (t) => 0.43 * arc(u(t)),
            };
          }),
          echo({
            pose: 'support',
            x: 2.61,
            y: -0.17,
            opacity: (t) => (resonant ? 0.86 : 0.59) * visit(t),
            facing: 'backward',
            lift: (t) => 0.94 + 0.49 * visit(t),
          }),
          {
            kind: 'sprite',
            image: props.lantern,
            x: (t) => mix(2.62, 0.77, take(t)),
            y: (t) => -2.66 + 1.23 * take(t),
            width: (t) => 1.24 * ease(t, 4.47, 5.84),
            rotation: (t) => -0.39 * arc(take(t)),
          },
          effect(petalsSprite, {
            start: 3.19,
            duration: 2.28,
            x: 2.63,
            y: -2.57,
            width: 4.47,
            opacity: 0.73,
            depth: -0.24,
          }),
        ];
      },
    },
    complete(outcomes.lantern, 'Lit the lamp of an absent friend', 'sunderedSky-night-watch'),
  ],
};
