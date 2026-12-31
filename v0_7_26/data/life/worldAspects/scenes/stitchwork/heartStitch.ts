import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, envelope, mix, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const heartStitchScene: WorldScene = {
  id: 'stitchwork-heart-stitch',
  inputs: traveller(
    [callings.healer, callings.scribe],
    signs.medicine,
    clue('stitchwork-heart-stitch', signs.medicine, (person) => person.item === 'purify'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Threading dew through a blossom',
      duration: 6.6,

      tracks({ participants: { traveller: person } }) {
        const resonant = signs.medicine(person);
        const stitch = smoothStep(1.1, 3.56);
        const bloom = smoothStep(3.44, 4.49);
        const collect = smoothStep(4.77, 5.94);
        const bow = envelope(0.24, 1.1, 3.97, 5.18);
        const s = (t: number) => Math.sin(4 * Math.PI * stitch(t));
        return [
          actor({
            pose: (t) => supportPose(t, 0.26, 6.15),
            x: (t) => 0.29 * bow(t),
            y: 0,
            lean: (t) => bow(t) * (0.17 + 0.1 * s(t)),
            crouch: (t) => 0.52 * bow(t),
          }),
          { kind: 'shadow', x: 1.77, y: 0, width: 2.02, opacity: (t) => 0.41 * (1 - collect(t)) },
          {
            kind: 'sprite',
            image: props.blossom,
            x: 1.77,
            y: -1,
            width: (t) => 1.85 * (1 - bloom(t)),
            rotation: (t) => 0.27 * s(t),
          },
          {
            kind: 'sprite',
            image: props.fateNeedle,
            x: (t) => 1.77 + 0.72 * s(t),
            y: (t) => -1.81 + stitch(t),
            width: 1.94,
            rotation: (t) => 0.33 * s(t),
            opacity: bow,
            depth: 0.24,
          },
          ...[-1, 1].map((side): WorldSceneTrack => {
            const u = smoothStep(side < 0 ? 0.66 : 1.81, side < 0 ? 2.01 : 3.27);
            return {
              kind: 'sprite',
              image: props.dew,
              x: (t) => 1.77 + side * (1 - u(t)),
              y: (t) => -2.66 + 1.51 * u(t),
              width: (t) => 0.76 * arc(u(t)),
            };
          }),
          effect(petalsSprite, { start: 3.03, duration: 1.96, x: 1.77, y: -1.77, width: 5.4 }),
          {
            kind: 'sprite',
            image: equipment.pill(person),
            x: (t) => mix(1.77, 0.7, collect(t)),
            y: (t) => -1.02 - 1.4 * bloom(t) + collect(t),
            width: (t) => 1.09 * bloom(t),
          },
          ...include(
            resonant,
            effect(goldburstSprite, {
              start: 4.21,
              duration: 1.02,
              x: 1.77,
              y: -2.39,
              width: 3.67,
            }),
          ),
        ];
      },
    },
    complete(outcomes.pill, 'Drew a healing pill from a stitched blossom'),
  ],
};
