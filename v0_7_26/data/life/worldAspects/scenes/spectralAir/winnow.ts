import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, beats, envelope, mix, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, gust, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const winnowScene: WorldScene = {
  id: 'spectralAir-winnow',
  inputs: traveller([callings.smith, callings.outlaw, callings.warden], signs.ore),
  steps: [
    {
      kind: 'animation',
      activity: 'Winnowing ore in a whirlwind',
      duration: 6.88,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.ore(person);
        const gusts = beats([0.53, 1.12, 2.26], [2.54, 3.17, 4.16]);
        const draw = envelope(0.32, 1.01, 3.48, 4.35);
        const take = smoothStep(4.64, 6.15);
        const spin = smoothStep(1.4, 4.44);
        return [
          actor({
            pose: (t) => (gusts(t) > 0.64 ? 'offensive' : supportPose(t, 0.33, 6.36)),
            x: (t) => 0.35 * gusts(t),
            y: 0,
            lean: (t) => 0.17 * gusts(t) - 0.15 * arc(take(t)),
            crouch: (t) => 0.29 * draw(t),
          }),
          { kind: 'shadow', x: 2.37, y: 0, width: 2.96, opacity: (t) => 0.51 * (1 - take(t)) },
          {
            kind: 'sprite',
            image: props.fan,
            x: (t) => 0.77 + 0.93 * gusts(t),
            y: (t) => -1.89 + 0.76 * gusts(t),
            width: (t) => 1.99 * draw(t),
            rotation: (t) => -0.73 + 1.94 * gusts(t),
          },
          ...[0, 1, 2, 3, 4, 5].map((i): WorldSceneTrack => {
            const u = smoothStep(1 + i * 0.19, 4.13 + i * 0.21);
            const a = (t: number) => 2 * Math.PI * (u(t) * 1.89 + i / 6);
            const x = (t: number) => 2.47 + 1.14 * Math.cos(a(t));
            return {
              kind: 'sprite',
              image: equipment.ore(person),
              x,
              y: (t) => -0.43 - 0.19 * Math.sin(a(t)) - u(t) * 4.81,
              width: (t) => 0.84 * (1 - u(t)),
              rotation: a,
              depth: (t) => Math.sin(a(t)) * 0.32,
            };
          }),
          {
            kind: 'sprite',
            image: props.ruby,
            x: (t) => mix(2.51, 0.73, take(t)),
            y: (t) => -0.54 - 2.87 * spin(t) + 1.97 * take(t),
            width: 1.18,
            rotation: (t) => spin(t) * 9,
          },
          ...[0.86, 2.56].map((at): WorldSceneTrack => {
            return gust({
              phase: (t) => (t - at) / 2.19,
              x: 2.43,
              y: -1.77,
              facing: 'forward',
              width: 4.92,
            });
          }),
          effect(goldburstSprite, {
            start: 3.89,
            duration: 1.22,
            x: 2.51,
            y: -3.38,
            width: resonant ? 4.52 : 3.27,
          }),
        ];
      },
    },
    complete(outcomes.ruby, 'Separated a ruby from the gravel', 'spectralAir-singing-tip'),
  ],
};
