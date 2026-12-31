import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { silkKnotSprite } from '../../../../vfx/sprites/silk-knot';
import * as callings from '../shared/callings';
import { arc, mix, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, cord, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const redThreadsScene: WorldScene = {
  id: 'stitchwork-red-threads',
  inputs: traveller([callings.seeker, callings.scribe, callings.courier], signs.beloved),
  steps: [
    {
      kind: 'animation',
      activity: 'Knotting two strands of fate',
      duration: 7.63,
      reach: 3.7,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.beloved(person);
        const turn = smoothStep(0.77, 3.81);
        const tie = smoothStep(3.85, 4.81);
        const take = smoothStep(5.41, 6.97);
        const sway = (t: number) => Math.sin(turn(t) * 4 * Math.PI);
        return [
          actor({
            pose: (t) => supportPose(t, 0.32, 7.14),
            x: (t) => -0.17 * sway(t),
            y: 0,
            lean: (t) => -0.17 * tie(t) * (1 - take(t)) + 0.1 * sway(t),
          }),
          ...[-1, 1].flatMap((side): WorldSceneTrack[] => {
            const u = (t: number) => turn(t) * 2 * Math.PI;
            const x = (t: number) => 1.85 + side * 1.13 * Math.cos(u(t)) * (1 - tie(t));
            const y = (t: number) => -2.08 + side * 0.97 * Math.sin(u(t));
            const kx = (t: number) => mix(1.83 + side * 0.6, 0.68 + side * 0.41, take(t));
            return [
              cord({ fromX: 0.59, fromY: -1.48, toX: x, toY: y, opacity: (t) => 1 - tie(t) }),
              {
                kind: 'sprite',
                image: side > 0 ? props.jade : props.ruby,
                x,
                y,
                width: (t) => 0.91 * (1 - tie(t)),
                rotation: u,
              },
              {
                kind: 'sprite',
                image: props.fateKnot,
                x: kx,
                y: (t) => -2.11 + 0.64 * take(t) + 0.18 * side * arc(take(t)),
                width: (t) => 0.98 * tie(t),
                rotation: 0.14 * side,
              },
            ];
          }),
          effect(silkKnotSprite, { start: 3.47, duration: 2.26, x: 1.85, y: -2.15, width: 4.87 }),
          ...include(
            resonant,
            effect(petalsSprite, {
              start: 5.13,
              duration: 2.1,
              x: 1.36,
              y: -2.13,
              width: 4.44,
              opacity: 0.8,
              depth: -0.1,
            }),
          ),
        ];
      },
    },
    complete(outcomes.knot, 'Made a pair of matching love knots', 'stitchwork-silk-ferry'),
  ],
};
