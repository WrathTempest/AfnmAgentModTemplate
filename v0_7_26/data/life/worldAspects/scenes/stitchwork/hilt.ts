import type { WorldScene } from '../../../../../types/worldScene';
import { silkKnotSprite } from '../../../../vfx/sprites/silk-knot';
import { silkSeverSprite } from '../../../../vfx/sprites/silk-sever';
import { steelSprite } from '../../../../vfx/sprites/steel';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { ease, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const hiltScene: WorldScene = {
  id: 'stitchwork-hilt',
  inputs: traveller([callings.smith, callings.sword], signs.broken),
  steps: [
    {
      kind: 'animation',
      activity: 'Lashing a split hilt with spirit silk',
      duration: 6.78,
      reach: 3.9,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.broken(person);
        const wrap = smoothStep(0.65, 3.78);
        const wind = peak(3.87, 4.77, 5.14);
        const sweep = peak(4.75, 5.2, 6.31);
        const raise = smoothStep(3.19, 4.29);
        const x = (t: number) => 1.58 + 0.55 * raise(t) - 0.83 * wind(t) + 0.68 * sweep(t);
        const y = (t: number) => -1.12 - 0.83 * raise(t) - 1.05 * wind(t) + 0.61 * sweep(t);
        const a = (t: number) => 8 * Math.PI * wrap(t);
        return [
          actor({
            pose: (t) => (sweep(t) > 0.3 ? 'offensive' : supportPose(t, 0.28, 6.2)),
            x: (t) => 0.68 * sweep(t) - 0.52 * wind(t),
            y: 0,
            lean: (t) => 0.24 * sweep(t) - 0.17 * wind(t),
            crouch: (t) => 0.41 * (1 - raise(t)) * ease(t, 0.31, 0.76),
          }),
          { kind: 'shadow', x: 1.61, y: 0, width: 2.74, opacity: (t) => 0.35 * (1 - raise(t)) },
          {
            kind: 'sprite',
            image: equipment.sword(person),
            x,
            y,
            width: 2.39,
            rotation: (t) => -2.35 - 0.41 * raise(t) - 0.85 * wind(t) + 1.28 * sweep(t),
          },
          {
            kind: 'sprite',
            image: props.spool,
            x: (t) => 1.06 + 0.29 * Math.cos(a(t)),
            y: (t) => -1.12 + 0.76 * Math.sin(a(t)),
            width: 0.96,
            rotation: a,
            opacity: (t) => 1 - raise(t),
            depth: (t) => (Math.cos(a(t)) > 0.0 ? 0.22 : -0.07),
          },
          {
            kind: 'sprite',
            image: props.fateKnot,
            x: 0.71,
            y: -1.12,
            width: (t) => 0.65 * wrap(t),
            opacity: (t) => 1 - raise(t),
          },
          effect(silkKnotSprite, { start: 2.72, duration: 1.43, x: 0.88, y: -1.23, width: 3.31 }),
          effect(steelSprite, { start: 4.92, duration: 1.07, x: 2.87, y: -1.51, width: 5.02 }),
          ...include(
            resonant,
            effect(silkSeverSprite, { start: 5.17, duration: 1.21, x: 2.94, y: -1.7, width: 3.59 }),
          ),
        ];
      },
    },
    complete(outcomes.repair, 'Bound the sword grip with scarlet silk', 'stitchwork-tripwire'),
  ],
};
