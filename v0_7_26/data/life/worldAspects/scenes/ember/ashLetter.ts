import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { silkKnotSprite } from '../../../../vfx/sprites/silk-knot';
import * as callings from '../shared/callings';
import { envelope, fadeOut, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const ashLetterScene: WorldScene = {
  id: 'ember-ash-letter',
  inputs: traveller([callings.courier, callings.scribe, callings.outlaw], signs.beloved),
  steps: [
    {
      kind: 'animation',
      activity: 'Tracing a letter in warm ash',
      duration: 7.35,

      tracks({ participants: { traveller: person } }) {
        const resonant = signs.beloved(person);
        const write = envelope(0.41, 1.12, 3.37, 4.12);
        const fold = smoothStep(3.49, 4.81);
        const rise = smoothStep(4.36, 5.87);
        const hand = smoothStep(5.87, 6.88);
        return [
          actor({
            pose: (t) => supportPose(t, 0.37, 6.91),
            x: (t) => 0.51 * write(t),
            y: 0,
            lean: (t) => write(t) * (0.22 + 0.08 * Math.sin(6 * t)),
            crouch: (t) => 0.59 * write(t),
          }),
          {
            kind: 'sprite',
            image: props.paper,
            x: 1.92,
            y: (t) => -0.54 - 0.79 * fold(t),
            width: (t) => 2.1 * (1 - fold(t)),
            rotation: (t) => 1.76 * fold(t),
            depth: -0.1,
          },
          {
            kind: 'sprite',
            image: props.brush,
            x: (t) => 1.87 + 0.54 * Math.sin(5 * t),
            y: (t) => -1.29 - 0.21 * Math.sin(9 * t),
            width: 1.47,
            rotation: (t) => 0.29 * Math.cos(6 * t),
            opacity: write,
          },
          ...[0, 1, 2].map((i): WorldSceneTrack => {
            return effect(cinderHitSprite, {
              start: 1.02 + 0.74 * i,
              duration: 1.11,
              x: 1.46 + i * 0.49,
              y: -0.86,
              width: 1.31,
            });
          }),
          {
            kind: 'sprite',
            image: props.lantern,
            x: (t) => 1.92 - 1.17 * hand(t),
            y: (t) => -1.13 - 1.93 * rise(t) + 1.51 * hand(t),
            width: (t) => 1.21 * fold(t),
            rotation: (t) => 0.16 * Math.sin(t * 4),
            opacity: fadeOut(6.97, 7.31),
          },
          effect(goldburstSprite, {
            start: 4.28,
            duration: 1.41,
            x: 1.9,
            y: (t) => -1.62 - rise(t),
            width: 3.28,
          }),
          ...include(
            resonant,
            effect(silkKnotSprite, { start: 5.11, duration: 1.71, x: 1.94, y: -2.39, width: 3.19 }),
          ),
        ];
      },
    },
    complete(outcomes.lantern, 'Lifted a page of flame from the ash', 'ember-smoke-witness'),
  ],
};
