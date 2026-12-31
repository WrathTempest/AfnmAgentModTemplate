import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import * as callings from '../shared/callings';
import { arc, envelope, fadeOut, mix, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, echo, effect, gust, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const unheardSongScene: WorldScene = {
  id: 'spectralAir-unheard-song',
  inputs: traveller([callings.seeker, callings.healer, callings.courier], signs.grief),
  steps: [
    {
      kind: 'animation',
      activity: 'Playing a farewell across the wind well',
      duration: 7.91,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.grief(person);
        const lift = envelope(0.45, 1.11, 3.42, 4.34);
        const answer = envelope(3.28, 4.69, 5.42, 6.95);
        const lower = peak(5.36, 6.19, 7.57);
        const glow = smoothStep(4.98, 6.06);
        const take = smoothStep(6.17, 7.38);
        return [
          actor({
            pose: (t) => supportPose(t, 0.34, 7.4),
            x: (t) => 0.24 * lower(t),
            y: 0,
            lean: (t) => -0.16 * lift(t) + 0.26 * lower(t),
            crouch: (t) => 0.36 * lower(t),
          }),
          {
            kind: 'sprite',
            image: props.flute,
            x: 0.79,
            y: (t) => -1.32 - 0.67 * lift(t),
            width: 1.83,
            rotation: (t) => 1.29 + 0.12 * Math.sin(5 * t) * lift(t),
            opacity: fadeOut(3.6, 4.3),
          },
          ...[1.09, 1.92, 2.7].map((at): WorldSceneTrack => {
            return gust({
              phase: (t) => (t - at) / 1.56,
              x: 1.62,
              y: (t) => -1.97 - (t - at) * 0.72,
              facing: 'forward',
              width: 3.41,
            });
          }),
          echo({
            pose: 'support',
            x: 2.94,
            y: -0.15,
            opacity: (t) => answer(t) * (resonant ? 0.78 : 0.51),
            facing: 'backward',
            lift: (t) => 0.49 + 0.22 * Math.sin(t * 4),
          }),
          {
            kind: 'sprite',
            image: props.smoke,
            x: 2.94,
            y: -0.45,
            width: 3.42,
            rotation: 0.19,
            opacity: (t) => 0.81 * answer(t),
          },
          gust({ phase: (t) => (t - 4.53) / 1.63, x: 2.12, y: -2.01, facing: 'backward' }),
          {
            kind: 'sprite',
            image: props.lantern,
            x: (t) => mix(2.42, 0.75, take(t)),
            y: (t) => -1.52 + 0.32 * arc(take(t)),
            width: (t) => 1.21 * glow(t),
            rotation: (t) => 0.14 * Math.sin(5 * t),
          },
          effect(goldburstSprite, { start: 5.47, duration: 1.26, x: 2.31, y: -1.57, width: 3.32 }),
        ];
      },
    },
    complete(
      outcomes.lantern,
      'Heard the answering verse in the mist',
      'spectralAir-sheltered-light',
    ),
  ],
};
