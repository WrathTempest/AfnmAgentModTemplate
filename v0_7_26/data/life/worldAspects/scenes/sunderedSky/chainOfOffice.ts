import type { WorldScene } from '../../../../../types/worldScene';
import { gravityPinchSprite } from '../../../../vfx/sprites/gravity-pinch';
import { silkWardSprite } from '../../../../vfx/sprites/silk-ward';
import * as callings from '../shared/callings';
import { arc, fadeOut, mix, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const chainOfOfficeScene: WorldScene = {
  id: 'sunderedSky-chain-of-office',
  inputs: traveller([callings.outlaw, callings.scribe, callings.smith], signs.ore),
  steps: [
    {
      kind: 'animation',
      activity: 'Taking a forbidden chain of office',
      duration: 6.8,
      reach: 3.9,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.ore(person);
        const grab = smoothStep(0.41, 1.61);
        const take = smoothStep(1.78, 3.26);
        const strike = smoothStep(3.72, 4.36);
        const stagger = peak(3.82, 4.36, 5.64);
        const x = (t: number) => 1.17 * (grab(t) - take(t)) - 0.69 * stagger(t);
        const rise = smoothStep(2.12, 3.5);
        return [
          actor({
            pose: (t) => (stagger(t) > 0.34 ? 'hit' : supportPose(t, 0.38, 6.12)),
            x,
            y: 0,
            lift: (t) => 0.35 * stagger(t),
            lean: (t) => 0.23 * (grab(t) - take(t)) - 0.29 * stagger(t),
            crouch: (t) => 0.43 * (grab(t) - take(t)),
          }),
          { kind: 'shadow', x: 2.21, y: 0, width: 2.61 },
          {
            kind: 'sprite',
            image: props.ledge,
            x: 2.21,
            y: -0.72,
            width: 1.83,
          },
          {
            kind: 'sprite',
            image: props.chain,
            x: (t) => mix(2.16, x(t), take(t)),
            y: (t) => -1.62 - 0.64 * arc(take(t)) - 0.36 * take(t),
            width: 1.56,
            rotation: (t) => 0.66 * (1 - take(t)),
            opacity: fadeOut(4.31, 5.71),
            depth: 0.23,
          },
          {
            kind: 'sprite',
            image: props.mask,
            x: (t) => mix(2.32, x(t), strike(t)),
            y: (t) => -1.34 - 2.22 * rise(t) + 1.46 * strike(t),
            width: (t) => 1.66 * rise(t),
            rotation: (t) => 1.67 * arc(strike(t)),
            opacity: fadeOut(4.57, 5.86),
            depth: 0.25,
          },
          effect(gravityPinchSprite, {
            start: 3.95,
            duration: 1.99,
            x,
            y: -1.7,
            width: resonant ? 5.34 : 4.32,
          }),
          effect(silkWardSprite, { start: 4.47, duration: 1.86, x, y: -1.54, width: 3.87 }),
        ];
      },
    },
    complete(outcomes.curse, 'Awoke a magistrate’s curse', 'sunderedSky-restitution'),
  ],
};
