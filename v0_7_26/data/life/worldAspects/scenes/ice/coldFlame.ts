import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { windSprite } from '../../../../vfx/sprites/wind';
import * as callings from '../shared/callings';
import { arc, beats, ease, envelope, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const coldFlameScene: WorldScene = {
  id: 'ice-cold-flame',
  inputs: traveller([callings.healer, callings.seeker, callings.courier], signs.grief),
  steps: [
    {
      kind: 'animation',
      activity: 'Lighting a vigil lamp in a blizzard',
      duration: 7.41,
      reach: 3.7,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.grief(person);
        const wind = beats([0.52, 1.65, 2.64], [2.27, 3.11, 4.18]);
        const shelter = envelope(1.15, 2.24, 4.72, 5.85);
        const carry = smoothStep(5.39, 6.63);
        return [
          actor({
            pose: (t) => (wind(t) > 0.8 ? 'hit' : supportPose(t, 0.39, 6.95)),
            x: (t) => 0.78 * shelter(t) - 0.19 * wind(t),
            y: 0,
            lean: (t) => 0.33 * shelter(t),
            crouch: (t) => 0.57 * shelter(t),
          }),
          { kind: 'shadow', x: 1.84, y: 0, width: 1.78, opacity: (t) => 0.41 * (1 - carry(t)) },
          {
            kind: 'sprite',
            image: props.lantern,
            x: (t) => 1.84 - 1.06 * carry(t),
            y: (t) => -1.1 - 0.36 * carry(t) - 0.44 * arc(carry(t)),
            width: 1.12,
            rotation: (t) => -0.31 * wind(t),
            opacity: (t) => 0.53 + 0.47 * ease(t, 3.68, 4.57),
          },
          ...[0.41, 1.97].map((beat): WorldSceneTrack => {
            return effect(windSprite, {
              start: beat,
              duration: 1.83,
              x: (t) => 2.71 - (t - beat) * 1.64,
              y: -1.43,
              width: 4.27,
              facing: 'backward',
            });
          }),
          {
            kind: 'sprite',
            image: props.fan,
            x: (t) => 1.07 + shelter(t) * 1.44,
            y: (t) => -1.42 - 0.52 * shelter(t),
            width: (t) => 2.08 * shelter(t),
            rotation: 1.32,
            opacity: shelter,
            depth: -0.14,
          },
          effect(cinderHitSprite, { start: 3.69, duration: 1.17, x: 1.83, y: -1.1, width: 2.09 }),
          effect(goldburstSprite, { start: 4.12, duration: 1.43, x: 1.83, y: -1.11, width: 3.76 }),
          ...include(
            resonant,
            effect(petalsSprite, { start: 5.37, duration: 1.96, x: 1.18, y: -2.01, width: 4.12 }),
          ),
        ];
      },
    },
    complete(outcomes.lantern, 'Kept a vigil flame alight through the storm', 'ice-name-in-glass'),
  ],
};
