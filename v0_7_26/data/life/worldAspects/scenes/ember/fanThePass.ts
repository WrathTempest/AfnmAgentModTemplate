import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { windSprite } from '../../../../vfx/sprites/wind';
import * as callings from '../shared/callings';
import { arc, beats, ease, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const fanThePassScene: WorldScene = {
  id: 'ember-fan-the-pass',
  inputs: traveller([callings.courier, callings.scribe, callings.warden], signs.parcel),
  steps: [
    {
      kind: 'animation',
      activity: 'Fanning ash off a buried waystone',
      duration: 6.84,
      reach: 4.7,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.parcel(person);
        const sweep = beats([0.68, 1.49, 2.22], [2.11, 2.94, 3.81]);
        const dig = smoothStep(1.34, 3.36);
        const pry = smoothStep(3.87, 5.49);
        return [
          actor({
            pose: (t) => (sweep(t) > 0.54 ? 'offensive' : supportPose(t, 0.33, 6.34)),
            x: (t) => 0.46 * sweep(t) + 0.75 * arc(pry(t)),
            y: 0,
            lean: (t) => 0.25 * sweep(t),
            crouch: (t) => 0.41 * arc(pry(t)),
          }),
          { kind: 'shadow', x: 2.51, y: 0, width: 2.59 },
          {
            kind: 'sprite',
            image: props.stone,
            x: 2.51,
            y: (t) => -0.18 - 0.91 * dig(t),
            width: 1.94,
            opacity: (t) => 0.48 + 0.52 * dig(t),
            depth: -0.1,
          },
          {
            kind: 'sprite',
            image: props.tally,
            x: (t) => 2.45 - 1.62 * pry(t),
            y: (t) => -1.09 - 0.44 * pry(t) - 1.45 * arc(pry(t)),
            width: 1.01,
            rotation: (t) => 0.41 * (1 - pry(t)),
            opacity: (t) => dig(t) - ease(t, 6.15, 6.72),
          },
          {
            kind: 'sprite',
            image: props.fan,
            x: (t) => 0.64 + 0.79 * sweep(t),
            y: (t) => -2.02 + 0.85 * sweep(t),
            width: 2.06,
            rotation: (t) => -0.46 + 1.87 * sweep(t),
            opacity: [
              { time: 0.31, value: 0 },
              { time: 0.83, value: 1, interpolation: 'smoothstep' },
              { time: 3.4, value: 1 },
              { time: 4.12, value: 0, interpolation: 'smoothstep' },
            ],
          },
          ...[1.18, 2.59].flatMap((at): WorldSceneTrack[] => {
            const u = smoothStep(at, at + 1.43);
            return [
              effect(windSprite, { start: at, duration: 1.02, x: 2.35, y: -1.24, width: 3.95 }),
              {
                kind: 'sprite',
                image: props.smoke,
                x: (t) => 2.39 + 2.19 * u(t),
                y: (t) => -0.72 - 1.41 * u(t),
                width: 3.6,
                rotation: (t) => 0.36 * u(t),
                opacity: (t) => 1 - u(t),
                depth: 0.26,
              },
            ];
          }),
          ...include(
            resonant,
            effect(inscriptionSprite, {
              start: 4.72,
              duration: 1.57,
              x: 1.12,
              y: -1.82,
              width: 3.99,
            }),
          ),
        ];
      },
    },
    complete(outcomes.tally, 'Recovered a route tally from a waystone', 'ember-fire-walk'),
  ],
};
