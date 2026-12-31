import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { rootRampart } from '../../../../vfx/materials/root-rampart';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, fadeOut, peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const tollScene: WorldScene = {
  id: 'tempering-toll',
  inputs: traveller([callings.outlaw, callings.courier, callings.smith], signs.debt),
  steps: [
    {
      kind: 'animation',
      activity: 'Opening a pressure lock with a hammer',
      duration: 7.21,
      reach: 4.1,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.debt(person);
        const turn = smoothStep(0.63, 2.11);
        const hit = peak(2.13, 2.66, 3.44);
        const open = smoothStep(2.83, 4.08);
        const catchSeal = smoothStep(4.09, 5.95);
        return [
          actor({
            pose: (t) => (hit(t) > 0.36 ? 'offensive' : supportPose(t, 0.29, 6.59)),
            x: (t) => 0.59 * hit(t) - 0.42 * arc(catchSeal(t)),
            y: 0,
            lean: (t) => 0.22 * hit(t) - 0.13 * arc(open(t)),
            crouch: (t) => 0.38 * hit(t),
          }),
          ...[-1, 1].map((side): WorldSceneTrack => {
            return {
              kind: 'sprite',
              image: equipment.ingot(person),
              x: (t) => 2.41 + side * (0.39 + 0.84 * open(t)),
              y: -1.15,
              width: 1.49,
              rotation: (t) => 0.95 + side * 1.57 * open(t),
              opacity: (t) => 1 - catchSeal(t),
            };
          }),
          {
            kind: 'sprite',
            image: props.disc,
            x: 2.41,
            y: -1.37,
            width: 1.66,
            rotation: (t) => 4.71 * turn(t),
            opacity: (t) => 1 - open(t),
            depth: 0.21,
          },
          {
            kind: 'sprite',
            image: equipment.hammer(person),
            x: (t) => 0.69 + 0.95 * hit(t),
            y: (t) => -1.61 - 0.83 * turn(t) + 1.19 * hit(t),
            width: 1.77,
            rotation: (t) => 0.21 + 2.31 * hit(t),
            opacity: windowed(0.36, 3.31),
            depth: 0.33,
          },
          effect(rootRampart, { start: 2.51, duration: 1.53, x: 2.34, y: -1.54, width: 3.11 }),
          {
            kind: 'sprite',
            image: props.seal,
            x: (t) => 2.41 - 1.62 * catchSeal(t),
            y: (t) => -1.24 - 0.33 * catchSeal(t) - 2.51 * arc(catchSeal(t)),
            width: (t) => 1.41 * open(t),
            rotation: (t) => 5.41 * catchSeal(t),
            opacity: fadeOut(6.51, 7.14),
          },
          ...include(
            resonant,
            effect(formationSupportSprite, {
              start: 5.38,
              duration: 1.62,
              x: 0.97,
              y: -1.54,
              width: 3.76,
            }),
          ),
        ];
      },
    },
    complete(
      outcomes.seal,
      'Recovered a smith’s seal from an iron lock',
      'tempering-flying-hammers',
    ),
  ],
};
