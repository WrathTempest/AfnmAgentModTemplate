import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { frostSprite } from '../../../../vfx/sprites/frost';
import * as callings from '../shared/callings';
import { arc, ease, envelope, mix, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, gust, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const windHarpScene: WorldScene = {
  id: 'spectralAir-wind-harp',
  inputs: traveller([callings.healer, callings.scribe, callings.seeker], signs.medicine),
  steps: [
    {
      kind: 'animation',
      activity: 'Drawing mist across a wind harp',
      duration: 7.37,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.medicine(person);
        const play = envelope(0.45, 1.58, 4.32, 5.39);
        const take = smoothStep(5.44, 6.73);
        const arm = (t: number) => play(t) * Math.sin(t * 6);
        return [
          actor({
            pose: (t) => supportPose(t, 0.29, 6.82),
            x: (t) => 0.43 * play(t) + 0.45 * arc(take(t)),
            y: 0,
            lean: (t) => 0.14 * play(t) + 0.13 * arm(t),
            crouch: (t) => 0.27 * play(t),
          }),
          { kind: 'shadow', x: 2.29, y: 0, width: 3.12, opacity: (t) => 0.44 * (1 - take(t)) },
          ...[1.29, 3.2].map((x): WorldSceneTrack => {
            return {
              kind: 'sprite',
              image: props.fork,
              x,
              y: -1.45,
              width: 1.22,
              opacity: (t) => 1 - take(t),
              depth: -0.17,
            };
          }),
          ...[0, 1, 2].flatMap((i): WorldSceneTrack[] => {
            const beat = peak(1.3 + i, 1.67 + i, 2.27 + i);
            const y = (t: number) => -1.88 + i * 0.42 + 0.14 * beat(t) * Math.sin(t * 35);
            const drip = smoothStep(2.14 + i, 3.24 + i);
            return [
              {
                kind: 'sprite',
                image: props.fateCord,
                x: 2.23,
                y,
                width: 1.93,
                rotation: (t) => 0.077 * beat(t),
                opacity: (t) => 1 - take(t),
              },
              {
                kind: 'sprite',
                image: props.dew,
                x: (t) => 2.15 + 0.37 * arm(t),
                y: (t) => mix(y(t), -0.55, drip(t)),
                width: (t) => 0.56 * arc(drip(t)),
              },
              gust({
                phase: (t) => (t - 1.14 - i) / 1.29,
                x: 2.34,
                y,
                facing: 'forward',
                width: 3.18,
              }),
            ];
          }),
          {
            kind: 'sprite',
            image: props.bowl,
            x: 2.25,
            y: -0.42,
            width: 1.76,
            opacity: (t) => 1 - take(t),
            depth: 0.17,
          },
          {
            kind: 'sprite',
            image: props.dew,
            x: (t) => mix(2.25, 0.73, take(t)),
            y: (t) => -0.61 - 0.82 * take(t) - 1.76 * arc(take(t)),
            width: (t) => 1.03 * ease(t, 4.21, 5.38),
            depth: 0.23,
          },
          ...include(
            resonant,
            effect(frostSprite, { start: 4.69, duration: 1.61, x: 2.21, y: -1.08, width: 3.21 }),
          ),
        ];
      },
    },
    complete(outcomes.dew, 'Collected dew from the harp strings', 'spectralAir-cold-flame'),
  ],
};
