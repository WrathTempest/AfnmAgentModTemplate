import type { WorldScene } from '../../../../../types/worldScene';
import { monsoonGeyser } from '../../../../vfx/materials/monsoon-geyser';
import { stormburstSprite } from '../../../../vfx/sprites/stormburst';
import * as callings from '../shared/callings';
import { ease, envelope, mix, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, brush, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const inkSpringScene: WorldScene = {
  id: 'halfmade-ink-spring',
  inputs: traveller([callings.healer, callings.scribe, callings.seeker], signs.medicine),
  steps: [
    {
      kind: 'animation',
      activity: 'Painting a spring on bare ground',
      duration: 7.1,
      reach: 3.8,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.medicine(person);
        const turn = smoothStep(0.57, 2.83);
        const open = smoothStep(2.51, 3.31);
        const jet = peak(3.03, 3.84, 4.77);
        const catchDew = smoothStep(4.69, 6.18);
        const bow = envelope(0.32, 1.1, 2.36, 3.22);
        const a = (t: number) => 2 * Math.PI * turn(t);
        const rise = smoothStep(3.32, 4.57);
        const y = (t: number) => -0.77 - 2.97 * rise(t) + 2.28 * catchDew(t);
        return [
          actor({
            pose: (t) => (jet(t) > 0.54 ? 'hit' : supportPose(t, 0.31, 6.58)),
            x: (t) => 0.57 * bow(t) - 0.53 * jet(t),
            y: 0,
            lift: (t) => 0.29 * jet(t),
            lean: (t) => 0.24 * (bow(t) - jet(t)),
            crouch: (t) => 0.57 * bow(t),
          }),
          {
            kind: 'shadow',
            x: 1.89,
            y: 0,
            width: 2.73,
            opacity: (t) => 0.39 * (turn(t) - catchDew(t)),
          },
          brush({
            x: (t) => 1.89 - 0.81 * Math.cos(a(t)),
            y: (t) => -0.64 + 0.49 * Math.sin(a(t)),
            rotation: (t) => -0.36 * Math.sin(a(t)),
            opacity: (t) => ease(t, 0.28, 0.72) - open(t),
          }),
          {
            kind: 'sprite',
            image: props.sealGate,
            x: 1.89,
            y: -0.78,
            width: (t) => 2.12 * turn(t),
            rotation: (t) => 2 * a(t),
            opacity: (t) => 1 - open(t),
          },
          {
            kind: 'sprite',
            image: props.openPool,
            x: 1.89,
            y: -0.76,
            width: (t) => 2.29 * (open(t) - catchDew(t)),
            rotation: (t) => -t,
          },
          effect(monsoonGeyser, {
            start: 2.7,
            duration: 2.29,
            x: 1.89,
            y: -2.23,
            width: 4.41,
            opacity: 0.98,
            depth: 0.05,
          }),
          {
            kind: 'sprite',
            image: props.dew,
            x: (t) => mix(1.89, 0.73, catchDew(t)),
            y,
            width: (t) => 1.21 * rise(t),
            rotation: (t) => Math.PI * catchDew(t),
          },
          ...include(
            resonant,
            effect(stormburstSprite, {
              start: 4.04,
              duration: 1.34,
              x: 1.89,
              y: -3.64,
              width: 3.53,
            }),
          ),
        ];
      },
    },
    complete(outcomes.dew, 'Drew fresh dew from a painted spring', 'halfmade-edible-ink'),
  ],
};
