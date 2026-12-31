import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import * as callings from '../shared/callings';
import { arc, mix, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, gust, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const windNestScene: WorldScene = {
  id: 'spectralAir-wind-nest',
  inputs: traveller([callings.warden, callings.healer, callings.courier], signs.beast, signs.noPet),
  steps: [
    {
      kind: 'animation',
      activity: 'Lowering a nest from an updraft',
      duration: 7.66,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.beast(person);
        const throwRope = smoothStep(0.79, 2.48);
        const pull = smoothStep(2.68, 5.34);
        const lift = peak(2.34, 3.26, 4.49);
        const take = smoothStep(5.52, 6.94);
        const x = (t: number) => 2.66 + 0.58 * Math.sin(t * 3) * (1 - pull(t)) - 0.91 * pull(t);
        const y = (t: number) => -4.04 - 0.43 * Math.cos(t * 3) * (1 - pull(t)) + 3.35 * pull(t);
        return [
          actor({
            pose: (t) => (lift(t) > 0.56 ? 'hit' : supportPose(t, 0.4, 7.23)),
            x: (t) => -0.37 * lift(t) + 0.36 * arc(take(t)),
            y: 0,
            lift: (t) => 1.01 * lift(t),
            lean: (t) => -0.25 * lift(t),
            crouch: (t) => 0.49 * arc(take(t)),
          }),
          { kind: 'shadow', x, y: 0, width: 2.26, opacity: (t) => 0.18 + 0.27 * pull(t) },
          {
            kind: 'sprite',
            image: props.basket,
            x,
            y,
            width: 1.93,
            rotation: (t) => 0.17 * Math.sin(t * 3) * (1 - pull(t)),
            opacity: (t) => 1 - take(t),
          },
          {
            kind: 'sprite',
            image: props.egg,
            x: (t) => mix(x(t), 0.72, take(t)),
            y: (t) => mix(y(t) - 0.46, -1.41, take(t)) - 0.84 * arc(take(t)),
            width: 1.13,
            rotation: (t) => 0.13 * Math.sin(t * 9),
          },
          {
            kind: 'sprite',
            image: props.coil,
            x: (t) => mix(0.75, x(t), throwRope(t)),
            y: (t) => mix(-1.41, y(t), throwRope(t)) - 1.37 * arc(throwRope(t)),
            width: (t) => 1.23 + throwRope(t),
            rotation: (t) => Math.PI * throwRope(t),
            opacity: (t) => 1 - pull(t),
          },
          ...[0, 1.57, 3.16].map((at): WorldSceneTrack => {
            return gust({
              phase: (t) => (t - at) / 1.95,
              x,
              y: (t) => y(t) + 0.51,
              facing: at === 1.57 ? 'backward' : 'forward',
            });
          }),
          ...include(
            resonant,
            effect(petalsSprite, { start: 5.09, duration: 1.78, x, y: -1.42, width: 3.41 }),
          ),
        ];
      },
    },
    complete(outcomes.egg, 'Rescued an egg from a floating nest', 'spectralAir-cloud-tracks', 150),
  ],
};
