import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { gravityPinchSprite } from '../../../../vfx/sprites/gravity-pinch';
import * as callings from '../shared/callings';
import { arc, envelope, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, echo, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const smokeWitnessScene: WorldScene = {
  id: 'ember-smoke-witness',
  inputs: traveller(
    [callings.outlaw, callings.seeker, callings.courier],
    signs.grief,
    clue('ember-smoke-witness', signs.grief, (person) => person.item === 'lantern'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Reading an omen in lantern smoke',
      duration: 7.63,
      reach: 4.54,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.grief(person);
        const lower = smoothStep(0.47, 1.39);
        const vision = envelope(1.84, 3.42, 4.89, 5.72);
        const thrust = peak(3.86, 4.75, 5.51);
        const reach = smoothStep(4.71, 5.94);
        const shock = peak(5.47, 5.99, 7.27);
        return [
          actor({
            pose: (t) => (shock(t) > 0.23 ? 'hit' : supportPose(t, 0.33, 5.69)),
            x: (t) => -0.79 * shock(t),
            y: 0,
            lean: (t) => 0.21 * arc(lower(t)) - 0.41 * shock(t),
            crouch: (t) => 0.49 * arc(lower(t)),
          }),
          {
            kind: 'sprite',
            image: props.lantern,
            x: (t) => 0.68 + 1.13 * lower(t),
            y: (t) => -1.44 + 0.51 * lower(t),
            width: 0.99,
            opacity: (t) => 1 - reach(t),
          },
          ...[0, 1, 2, 3].map((i): WorldSceneTrack => {
            const u = smoothStep(1.21 + i * 0.78, 3.67 + i * 0.78);
            return {
              kind: 'sprite',
              image: props.smoke,
              x: (t) => 1.79 + 1.27 * u(t),
              y: (t) => -1.32 - 2.06 * u(t),
              width: (t) => 1.56 + 1.67 * u(t),
              rotation: 0.67,
              opacity: (t) => arc(u(t)),
              depth: 0.23,
            };
          }),
          echo({
            pose: (t) => (thrust(t) > 0.47 ? 'offensive' : 'idle'),
            x: (t) => 3.01 - 0.83 * thrust(t),
            y: -0.21,
            opacity: (t) => vision(t) * (resonant ? 0.97 : 0.72),
            facing: 'backward',
            lift: (t) => 0.34 * vision(t),
          }),
          {
            kind: 'sprite',
            image: props.mask,
            x: (t) => 3.01 - 0.83 * thrust(t) - 2.89 * reach(t),
            y: (t) => -2.27 + 0.32 * reach(t),
            width: 1.31,
            rotation: (t) => 0.29 * arc(reach(t)),
            opacity: envelope(2.67, 3.61, 6.04, 6.73),
          },
          effect(gravityPinchSprite, {
            start: 5.27,
            duration: 1.68,
            x: -0.32,
            y: -1.68,
            width: 4.13,
          }),
        ];
      },
    },
    complete(outcomes.curse, 'Saw a warning in a column of smoke', 'ember-burn-the-mask'),
  ],
};
