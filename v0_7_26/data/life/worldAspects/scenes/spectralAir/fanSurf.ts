import type { WorldScene } from '../../../../../types/worldScene';
import { stormburstSprite } from '../../../../vfx/sprites/stormburst';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import * as callings from '../shared/callings';
import { envelope, fadeOut, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, gust, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const fanSurfScene: WorldScene = {
  id: 'spectralAir-fan-surf',
  inputs: traveller(
    [callings.courier, callings.sword, callings.seeker],
    signs.parcel,
    clue('spectralAir-fan-surf', signs.parcel, (person) => person.tags.has('advanced')),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Riding a fan up the wind wall',
      duration: 7.45,
      reach: 3.92,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.parcel(person);
        const open = smoothStep(0.27, 1.44);
        const ride = envelope(1.33, 2.96, 4.92, 6.51);
        const cross = envelope(2.41, 3.33, 3.79, 5.06);
        const tilt = (t: number) => Math.sin(3.2 * t) * ride(t);
        const x = (t: number) => 2.03 * cross(t) + 0.36 * tilt(t);
        const y = (t: number) => (2.4 + 0.78 * cross(t)) * ride(t) + 0.17 * tilt(t);
        const land = peak(6.42, 6.59, 7.14);
        return [
          actor({
            pose: (t) =>
              cross(t) > 0.74 ? 'offensive' : open(t) > 0.14 && t < 6.77 ? 'support' : 'idle',
            x,
            y: 0,
            lift: y,
            lean: (t) => 0.21 * tilt(t),
            crouch: (t) => 0.56 * land(t),
          }),
          {
            kind: 'sprite',
            image: props.fan,
            x: (t) => x(t) + 0.78 * (1 - open(t)),
            y: (t) => -0.23 - y(t) - 1.26 * (1 - open(t)),
            width: (t) => open(t) * (1.19 + 1.92 * open(t)),
            rotation: (t) => Math.PI * open(t) + 0.21 * tilt(t),
            opacity: fadeOut(6.15, 6.76),
            depth: -0.07,
          },
          { kind: 'shadow', x, y: 0, width: 3.63, opacity: (t) => 0.37 * ride(t) },
          gust({
            phase: (t) => (t - 0.94) / 2.45,
            x,
            y: (t) => -0.76 - y(t) * 0.37,
            facing: 'forward',
            width: 5.46,
          }),
          gust({
            phase: (t) => (t - 3.53) / 2.26,
            x,
            y: (t) => -0.71 - y(t),
            facing: 'backward',
            width: 5.04,
          }),
          effect(stormburstSprite, {
            start: 5.24,
            duration: 1.8,
            x,
            y: (t) => -0.57 - y(t),
            width: 4.75,
          }),
          ...include(
            resonant,
            effect(supportCloudSprite, {
              start: 2.47,
              duration: 2.09,
              x,
              y: (t) => -1.43 - y(t),
              width: 4.83,
              opacity: 0.81,
              depth: -0.17,
            }),
          ),
        ];
      },
    },
    complete(outcomes.breakthrough, 'Balanced on a folding fan above the wind wall'),
  ],
};
