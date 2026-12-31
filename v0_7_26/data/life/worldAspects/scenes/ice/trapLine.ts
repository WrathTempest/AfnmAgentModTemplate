import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { bloomsporeRoostmoth } from '../../../../monsters/pillarCreation/bloomsporeRoostmoth';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import { silkSeverSprite } from '../../../../vfx/sprites/silk-sever';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import * as callings from '../shared/callings';
import { arc, ease, fadeOut, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const trapLineScene: WorldScene = {
  id: 'ice-trap-line',
  inputs: traveller([callings.warden, callings.outlaw, callings.courier], signs.beast),
  steps: [
    {
      kind: 'animation',
      activity: 'Freeing a snare from lake ice',
      duration: 6.89,
      reach: 4.8,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.beast(person);
        const lean = peak(0.46, 1.57, 2.06);
        const spring = smoothStep(1.78, 2.46);
        const dodge = (t: number) => arc(ease(t, 1.83, 3.08));
        const loose = smoothStep(3.29, 4.31);
        const take = smoothStep(4.53, 5.97);
        const flee = smoothStep(3.47, 5.58);
        return [
          actor({
            pose: (t) => (dodge(t) > 0.58 ? 'hit' : supportPose(t, 0.41, 6.58)),
            x: (t) => 0.67 * lean(t) - 1.18 * dodge(t),
            y: 0,
            lift: (t) => dodge(t) * 1.52,
            lean: (t) => -0.35 * dodge(t) + 0.21 * lean(t),
            crouch: (t) => 0.52 * lean(t),
          }),
          { kind: 'shadow', x: 1.95, y: 0, width: 2.53, opacity: (t) => 0.43 * (1 - spring(t)) },
          {
            kind: 'sprite',
            image: props.iceShard,
            x: 1.94,
            y: -0.65,
            width: 1.68,
            rotation: -0.2,
            opacity: (t) => 1 - spring(t),
          },
          effect(prismHitSprite, { start: 1.68, duration: 1.11, x: 1.93, y: -1.33, width: 3.43 }),
          {
            kind: 'sprite',
            image: props.collar,
            x: (t) => 1.96 - 1.61 * arc(spring(t)),
            y: (t) => -0.84 - 1.87 * arc(spring(t)),
            width: 1.87,
            rotation: (t) => 4.71 * spring(t),
            opacity: (t) => 1 - loose(t),
          },
          ...[-1, 1].map((d): WorldSceneTrack => {
            return {
              kind: 'sprite',
              image: props.fateCord,
              x: (t) => 2.14 + d * 1.14 * (1 - loose(t)) - 1.09 * arc(spring(t)),
              y: (t) => -0.97 - 1.57 * arc(spring(t)),
              width: (t) => 1.97 * (1 - loose(t)),
              rotation: (t) => d * (0.4 + 0.81 * arc(spring(t))),
            };
          }),
          effect(silkSeverSprite, { start: 3.16, duration: 1.45, x: 2, y: -1.36, width: 4.04 }),
          ...include(resonant, {
            kind: 'figure',
            image: bloomsporeRoostmoth.image,
            x: (t) => 3.27 + 1.41 * flee(t),
            y: -0.11,
            height: 1.81,
            opacity: (t) => 1 - flee(t),
            facing: 'forward',
            lift: (t) => 2.71 * flee(t),
          }),
          {
            kind: 'sprite',
            image: props.knot,
            x: (t) => 2 - 1.26 * take(t),
            y: (t) => -0.96 - 0.59 * take(t) - 1.03 * arc(take(t)),
            width: (t) => 1.34 * loose(t),
            rotation: (t) => 2.26 * (1 - take(t)),
            opacity: fadeOut(6.31, 6.83),
          },
          ...include(
            resonant,
            effect(supportQiSprite, {
              start: 4.67,
              duration: 1.64,
              x: 0.88,
              y: -1.83,
              width: 3.53,
            }),
          ),
        ];
      },
    },
    complete(outcomes.knot, 'Unwound a hunter’s frozen knot', 'ice-silk-canopy'),
  ],
};
