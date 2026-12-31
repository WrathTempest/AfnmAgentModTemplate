import type { WorldScene } from '../../../../../types/worldScene';
import { monsoonGeyser } from '../../../../vfx/materials/monsoon-geyser';
import { mirrorSprite } from '../../../../vfx/sprites/mirror';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, beats, mix, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const floodScene: WorldScene = {
  id: 'heartland-flood',
  inputs: traveller([callings.courier, callings.sword, callings.outlaw], signs.parcel),
  steps: [
    {
      kind: 'animation',
      activity: 'Calling up a ferryman’s ghost skiff',
      duration: 8.2,
      reach: 4.6,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.parcel(person);
        const row = windowed(0.47, 6.82, 1.34);
        const tug = beats([2.17, 3.33, 3.89], [3.92, 4.64, 5.7]);
        const fly = smoothStep(4.51, 6.73);
        const pull = (t: number) => 1.25 * row(t) - 0.52 * tug(t);
        const x = (t: number) => 3.6 - 0.81 * row(t) - 0.45 * tug(t);
        const pool = windowed(0.1, 7.43, 1.09);
        const lift = (t: number) => 0.6 * tug(t) + 1.46 * fly(t);
        return [
          actor({
            pose: (t) => (tug(t) > 0.7 ? 'offensive' : row(t) ? 'support' : 'idle'),
            x: pull,
            y: 0,
            lean: (t) => 0.19 * row(t) - 0.43 * tug(t),
            crouch: (t) => 0.41 * row(t),
          }),
          { kind: 'shadow', x, y: 0, width: 3.11, opacity: (t) => 0.42 * pool(t) },
          {
            kind: 'sprite',
            image: props.openPool,
            x,
            y: -0.41,
            width: (t) => 3.38 * pool(t),
            rotation: (t) => t * 0.46,
            opacity: 0.87,
            depth: -0.35,
          },
          effect(mirrorSprite, { start: 0.22, duration: 2.02, x, y: -1.28, width: 3.75 }),
          {
            kind: 'sprite',
            image: props.skiff,
            x,
            y: (t) => -0.63 + 0.11 * Math.sin(t * 6),
            width: 3.16,
            rotation: (t) => 0.19 * tug(t) - 0.26 * fly(t),
            opacity: (t) => row(t) * 0.76,
            depth: -0.26,
          },
          {
            kind: 'sprite',
            image: props.chain,
            x: (t) => x(t) - 1.13,
            y: -1.05,
            width: (t) => 0.93 + 0.61 * tug(t),
            rotation: -0.79,
            opacity: windowed(1.28, 5.14),
          },
          {
            kind: 'sprite',
            image: equipment.sword(person),
            x: (t) => mix(x(t), 0.74, fly(t)),
            y: (t) => -0.71 - lift(t) - 2.56 * arc(fly(t)),
            width: 2.17,
            rotation: (t) => 1.24 + fly(t) * 5.36,
            opacity: windowed(1.76, 7.87),
            depth: 0.25,
          },
          effect(monsoonGeyser, { start: 4.01, duration: 1.88, x: 2.88, y: -1.86, width: 3.74 }),
          ...include(resonant, {
            kind: 'sprite',
            image: props.box,
            x: (t) => x(t) + 0.72,
            y: -1.28,
            width: 1.44,
            rotation: -0.25,
            opacity: (t) => row(t) * (1 - fly(t)),
          }),
        ];
      },
    },
    complete(
      outcomes.blade,
      'Recalled the ferryman’s blade from a ghost skiff',
      'heartland-water-wheel',
    ),
  ],
};
