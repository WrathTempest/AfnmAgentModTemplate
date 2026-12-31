import type { WorldScene } from '../../../../../types/worldScene';
import { gravityPinchSprite } from '../../../../vfx/sprites/gravity-pinch';
import { silkKnotSprite } from '../../../../vfx/sprites/silk-knot';
import * as callings from '../shared/callings';
import { arc, mix, peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const bridgeScene: WorldScene = {
  id: 'fate-bridge',
  inputs: traveller([callings.courier, callings.seeker, callings.outlaw], signs.debt),
  steps: [
    {
      kind: 'animation',
      activity: 'Walking a thread over a fissure',
      duration: 8.4,
      reach: 4.6,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.debt(person);
        const cross = windowed(1.61, 7.93, 1.94);
        const dip = peak(3.57, 4.19, 4.92);
        const leap = (t: number) => arc(cross(t));
        const x = (t: number) => 3.47 * cross(t);
        const bridge = windowed(0.39, 8.16, 0.97);
        const take = smoothStep(4.05, 4.72);
        return [
          actor({
            pose: (t) => (cross(t) ? 'support' : 'idle'),
            x,
            y: 0,
            lift: (t) => 0.34 * cross(t) + 0.52 * leap(t),
            lean: (t) => 0.18 * Math.sin(t * 7) * leap(t) + 0.31 * dip(t),
            facing: (t) => (t > 5.61 && t < 7.89 ? 'backward' : 'forward'),
            crouch: (t) => 0.46 * dip(t),
          }),
          {
            kind: 'sprite',
            image: props.tornSeam,
            x: 1.94,
            y: -0.34,
            width: (t) => 0.91 * bridge(t),
            rotation: 0.54,
            opacity: bridge,
            depth: -0.35,
          },
          effect(gravityPinchSprite, {
            start: 0.39,
            duration: 1.65,
            x: 1.94,
            y: -0.34,
            width: 3.58,
            opacity: 0.82,
            depth: -0.28,
          }),
          { kind: 'shadow', x: 1.94, y: 0, width: 4, opacity: (t) => 0.37 * bridge(t) },
          {
            kind: 'sprite',
            image: props.fateCord,
            x: 1.92,
            y: -0.31,
            width: (t) => 4.43 * bridge(t),
            opacity: bridge,
            depth: -0.15,
          },
          {
            kind: 'sprite',
            image: props.pearl,
            x: (t) => mix(3.95, x(t) + 0.57, take(t)),
            y: (t) => -0.84 - 0.96 * take(t) - 0.44 * leap(t),
            width: 1.03,
            opacity: windowed(0.74, 8.12),
            depth: 0.2,
          },
          effect(silkKnotSprite, { start: 0.78, duration: 1.55, x: 1.88, y: -0.86, width: 3.61 }),
          ...include(
            resonant,
            effect(gravityPinchSprite, {
              start: 5.69,
              duration: 1.96,
              x: 1.93,
              y: -0.82,
              width: 4.72,
            }),
          ),
        ];
      },
    },
    complete(outcomes.pearl, 'Recovered a pearl from a fate fissure', 'fate-mourning'),
  ],
};
