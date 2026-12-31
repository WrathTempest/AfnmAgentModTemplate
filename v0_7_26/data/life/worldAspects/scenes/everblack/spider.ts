import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { latticefangStalker } from '../../../../monsters/lifeFlourishing/latticefangStalker';
import { silkSeverSprite } from '../../../../vfx/sprites/silk-sever';
import { steelSprite } from '../../../../vfx/sprites/steel';
import { stormburstSprite } from '../../../../vfx/sprites/stormburst';
import * as callings from '../shared/callings';
import { arc, ease, peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const spiderScene: WorldScene = {
  id: 'everblack-spider',
  inputs: traveller([callings.outlaw, callings.warden, callings.sword], signs.rival),
  steps: [
    {
      kind: 'animation',
      activity: 'Stealing a strand from a lightning web',
      duration: 7.45,
      reach: 5.25,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.rival(person);
        const pounce = (t: number) => arc(ease(t, 1.51, 3.17));
        const evade = (t: number) => arc(ease(t, 1.66, 3.5));
        const strike = peak(3.17, 3.93, 4.63);
        const retreat = smoothStep(3.97, 5.41);
        const tug = smoothStep(4.61, 6.21);
        return [
          actor({
            pose: (t) => (strike(t) > 0.42 ? 'offensive' : supportPose(t, 0.31, 6.98)),
            x: (t) => -0.61 * evade(t) + 0.83 * strike(t) - 0.36 * arc(tug(t)),
            y: 0,
            lift: (t) => 2.14 * evade(t),
            lean: (t) => 0.21 * strike(t) - 0.23 * arc(tug(t)),
            crouch: (t) => 0.42 * strike(t),
          }),
          {
            kind: 'figure',
            image: (t) =>
              pounce(t) > 0.18
                ? (latticefangStalker.offensiveImage?.image ?? latticefangStalker.image)
                : latticefangStalker.image,
            x: (t) => 3.29 - 2.66 * pounce(t) + 1.65 * retreat(t),
            y: -0.09,
            height: 2.32,
            opacity: (t) => 1 - retreat(t),
            facing: (t) => (retreat(t) > 0.1 ? 'forward' : 'backward'),
            lift: (t) => 0.36 * pounce(t),
          },
          ...[-1, 1].map((d): WorldSceneTrack => {
            return {
              kind: 'sprite',
              image: props.fateCord,
              x: 2.87,
              y: -1.31 + d * 0.55,
              width: (t) => 3.21 * (1 - tug(t)),
              rotation: d * 0.52,
              opacity: (t) => 1 - tug(t),
              depth: -0.22,
            };
          }),
          effect(stormburstSprite, { start: 1.18, duration: 1.47, x: 1.84, y: -1.27, width: 3.64 }),
          effect(silkSeverSprite, { start: 3.56, duration: 1.13, x: 2.44, y: -1.11, width: 3.74 }),
          {
            kind: 'sprite',
            image: props.knot,
            x: (t) => 2.94 - 2.24 * tug(t),
            y: (t) => -1.31 - 1.34 * arc(tug(t)),
            width: (t) => 1.31 * tug(t),
            rotation: (t) => 5 * tug(t),
            opacity: windowed(4.41, 7.29),
          },
          ...include(
            resonant,
            effect(steelSprite, { start: 3.26, duration: 1.11, x: 2.07, y: -1.81, width: 4.56 }),
          ),
        ];
      },
    },
    complete(outcomes.knot, 'Tied a knot in a lightning spider’s silk', 'everblack-silk-wick'),
  ],
};
