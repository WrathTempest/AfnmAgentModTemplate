import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { stormburstSprite } from '../../../../vfx/sprites/stormburst';
import * as callings from '../shared/callings';
import { arc, envelope, fadeOut, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const rainBasinScene: WorldScene = {
  id: 'ember-rain-basin',
  inputs: traveller([callings.healer, callings.seeker, callings.scribe], signs.medicine),
  steps: [
    {
      kind: 'animation',
      activity: 'Calling rain into a dry spring',
      duration: 7.34,

      tracks({ participants: { traveller: person } }) {
        const resonant = signs.medicine(person);
        const call = envelope(0.63, 1.71, 3.65, 4.61);
        const fill = smoothStep(2.33, 4.45);
        const bottle = smoothStep(4.81, 6.44);
        return [
          actor({
            pose: (t) => (call(t) > 0.77 ? 'offensive' : supportPose(t, 0.2, 6.89)),
            x: (t) => 0.44 * arc(bottle(t)),
            y: 0,
            lift: (t) => 0.53 * call(t),
            lean: (t) => -0.19 * call(t) + 0.2 * arc(bottle(t)),
            crouch: (t) => 0.48 * arc(bottle(t)),
          }),
          { kind: 'shadow', x: 1.81, y: 0, width: 2.89, opacity: (t) => 0.42 * (1 - bottle(t)) },
          {
            kind: 'sprite',
            image: props.cracks,
            x: 1.81,
            y: -0.75,
            width: 2.29,
            opacity: (t) => 1 - fill(t),
            depth: -0.23,
          },
          effect(cinderHitSprite, { start: 0.19, duration: 1.98, x: 1.81, y: -0.91, width: 3.36 }),
          {
            kind: 'sprite',
            image: props.smoke,
            x: 1.82,
            y: (t) => -3.43 - 0.97 * call(t),
            width: 4.68,
            opacity: call,
            depth: -0.12,
          },
          effect(stormburstSprite, { start: 1.13, duration: 1.97, x: 1.81, y: -4.12, width: 4.58 }),
          ...Array.from({ length: resonant ? 9 : 6 }, (_, i) => i).map((i): WorldSceneTrack => {
            const u = smoothStep(1.81 + i * 0.23, 2.67 + i * 0.23);
            return {
              kind: 'sprite',
              image: props.dew,
              x: 1.11 + 0.71 * ((2 * i) % 3),
              y: (t) => -4.19 + 3.72 * u(t) * u(t),
              width: 0.59,
              rotation: -0.81,
              opacity: (t) => arc(u(t)),
            };
          }),
          {
            kind: 'sprite',
            image: props.openPool,
            x: 1.81,
            y: -0.39,
            width: (t) => 1.68 * (fill(t) - bottle(t)),
            rotation: (t) => t,
          },
          {
            kind: 'sprite',
            image: props.dew,
            x: (t) => 1.81 - 1.09 * bottle(t),
            y: (t) => -0.47 - bottle(t) - 1.46 * arc(bottle(t)),
            width: (t) => 1.14 * bottle(t),
            opacity: fadeOut(6.79, 7.28),
          },
        ];
      },
    },
    complete(outcomes.dew, 'Drew a vial of dew from the steam', 'ember-ash-seed'),
  ],
};
