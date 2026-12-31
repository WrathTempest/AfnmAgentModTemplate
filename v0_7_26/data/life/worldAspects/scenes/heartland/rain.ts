import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { stormburstSprite } from '../../../../vfx/sprites/stormburst';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, ease, fadeOut, peak, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const rainScene: WorldScene = {
  id: 'heartland-rain',
  inputs: traveller([callings.healer, callings.scribe, callings.seeker], signs.ward),
  steps: [
    {
      kind: 'animation',
      activity: 'Ringing a rain bell over scorched ground',
      duration: 8.4,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.ward(person);
        const call = windowed(0.32, 4.37, 0.86);
        const ring = (t: number) => Math.sin(t * 8) * call(t);
        const bow = peak(5.42, 6.5, 7.8);
        return [
          actor({
            pose: (t) => (call(t) || bow(t) ? 'support' : 'idle'),
            x: (t) => 0.36 * bow(t),
            y: 0,
            lean: (t) => -0.13 * call(t) + 0.21 * bow(t),
            crouch: (t) => 0.54 * bow(t),
          }),
          {
            kind: 'sprite',
            image: props.bell,
            x: (t) => 0.89 + 0.38 * ring(t),
            y: (t) => -1.58 - 1.12 * call(t),
            width: 1.56,
            rotation: (t) => 0.61 * ring(t),
            opacity: call,
          },
          {
            kind: 'sprite',
            image: props.cracks,
            x: 2.22,
            y: -0.14,
            width: 3.4,
            opacity: fadeOut(3.6, 6.17),
            depth: -0.17,
          },
          effect(stormburstSprite, { start: 1.49, duration: 3.54, x: 2.15, y: -4.71, width: 5.22 }),
          ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i): WorldSceneTrack => {
            const u = (t: number) => ease(t - i * 0.21, 2.26, 3.58);
            return {
              kind: 'sprite',
              image: props.dew,
              x: (t) => 1.09 + (i % 3) * 1.17 - 0.43 * (1 - u(t)),
              y: (t) => -4.75 + 4.46 * u(t) * u(t),
              width: 0.55,
              opacity: (t) => arc(u(t)),
            };
          }),
          ...[-1, 0, 1].flatMap((i): WorldSceneTrack[] => {
            const grow = (t: number) => ease(t - i * 0.34, 4.22, 6.38);
            return [
              {
                kind: 'shadow',
                x: 2.19 + i * 1.15,
                y: 0,
                width: 1.26,
                opacity: (t) => 0.41 * grow(t),
              },
              {
                kind: 'sprite',
                image: equipment.herb(person),
                x: 2.19 + i * 1.15,
                y: (t) => -0.71 * grow(t),
                width: (t) => 1.28 * grow(t),
                rotation: 0.23 * i,
              },
            ];
          }),
          ...include(
            resonant,
            effect(petalsSprite, { start: 5.47, duration: 2.55, x: 2.15, y: -1.84, width: 5.91 }),
          ),
        ];
      },
    },
    complete(outcomes.herb, 'Brought rain to a patch of crimson dew flowers', 'heartland-pollen'),
  ],
};
