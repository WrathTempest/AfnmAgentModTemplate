import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { silkWardSprite } from '../../../../vfx/sprites/silk-ward';
import { steelSprite } from '../../../../vfx/sprites/steel';
import * as callings from '../shared/callings';
import { arc, ease, hold, mix, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const lotsScene: WorldScene = {
  id: 'fate-lots',
  inputs: traveller([callings.sword, callings.outlaw, callings.warden], signs.rival),
  steps: [
    {
      kind: 'animation',
      activity: 'Casting lots for the next duel',
      duration: 7.4,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.rival(person);
        const shake = windowed(0.48, 2.34);
        const pick = smoothStep(4.68, 6.34);
        const x = (t: number) => 0.17 * shake(t) * Math.sin(t * 19) + 0.82 * arc(pick(t));
        return [
          actor({
            pose: (t) => (t < 0.25 || t > 6.88 ? 'idle' : 'support'),
            x,
            y: 0,
            lean: (t) => 0.17 * shake(t) + 0.21 * arc(pick(t)),
            crouch: (t) => 0.43 * arc(pick(t)),
          }),
          {
            kind: 'sprite',
            image: props.cup,
            x: (t) => x(t) + 0.83,
            y: (t) => -1.45 - 0.54 * shake(t),
            width: 1.27,
            rotation: (t) => shake(t) * 0.4 + ease(t, 1.54, 2.31) * 1.74,
            opacity: windowed(0.15, 3.22),
          },
          ...[-1, 0, 1].flatMap((i): WorldSceneTrack[] => {
            const fly = (t: number) => ease(t - i * 0.14, 1.81, 3.46);
            const pull = (t: number) => (i === 0 ? pick(t) : 0);
            const dx = (t: number) =>
              mix(1 + x(t), 2.32 + i * 1.05, fly(t)) * (1 - pull(t)) + 0.64 * pull(t);
            return [
              {
                kind: 'shadow',
                x: dx,
                y: 0,
                width: 0.97,
                opacity: (t) => 0.38 * fly(t) * (1 - pick(t)),
              },
              {
                kind: 'sprite',
                image: props.tally,
                x: dx,
                y: (t) =>
                  -1.69 +
                  1.04 * fly(t) -
                  (2.51 - i * 0.55) * arc(fly(t)) -
                  pull(t) -
                  0.68 * arc(pull(t)),
                width: 0.78,
                rotation: (t) => fly(t) * Math.PI * 2 * i,
                opacity: (t) => hold(t - i * 0.14, 1.71, i === 0 ? 6.8 : 5.31, 0.3),
              },
            ];
          }),
          {
            kind: 'sprite',
            image: props.fateKnot,
            x: (t) => 2.32 - 1.68 * pick(t),
            y: (t) => -1.46 - pick(t),
            width: 1.14,
            opacity: windowed(3.56, 6.55),
          },
          effect(silkWardSprite, { start: 3.1, duration: 1.91, x: 2.32, y: -1.58, width: 3.95 }),
          ...include(
            resonant,
            effect(steelSprite, {
              start: 4.48,
              duration: 1.31,
              x: 2.16,
              y: -2.37,
              width: 5.1,
              facing: 'backward',
            }),
          ),
        ];
      },
    },
    complete(outcomes.tally, 'Drew the red lot', 'fate-writ'),
  ],
};
