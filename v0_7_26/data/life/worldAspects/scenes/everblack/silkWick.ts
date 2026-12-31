import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { lightningSprite } from '../../../../vfx/sprites/lightning';
import * as callings from '../shared/callings';
import { arc, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const silkWickScene: WorldScene = {
  id: 'everblack-silk-wick',
  inputs: traveller(
    [callings.scribe, callings.smith, callings.warden],
    signs.ward,
    clue('everblack-silk-wick', signs.ward, (person) => person.item === 'knot'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Drawing a charge out of an obsidian needle',
      duration: 6.94,
      reach: 4.09,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.ward(person);
        const wrap = smoothStep(0.61, 2.81);
        const spark = peak(2.77, 3.32, 3.89);
        const turn = smoothStep(3.34, 4.97);
        const take = smoothStep(5.16, 6.46);
        return [
          actor({
            pose: (t) => (spark(t) > 0.43 ? 'hit' : supportPose(t, 0.23, 6.61)),
            x: (t) => 0.39 * arc(wrap(t)) - 0.43 * spark(t),
            y: 0,
            lean: (t) => 0.15 * arc(wrap(t)) - 0.23 * spark(t),
            crouch: (t) => 0.51 * arc(take(t)),
          }),
          {
            kind: 'sprite',
            image: props.stone,
            x: 2.8,
            y: -1.06,
            width: 1.97,
            opacity: (t) => 1 - take(t),
            depth: -0.18,
          },
          {
            kind: 'sprite',
            image: props.needle,
            x: 2.68,
            y: -2.51,
            width: 1.84,
            rotation: -0.68,
            opacity: (t) => 1 - turn(t),
          },
          {
            kind: 'sprite',
            image: props.knot,
            x: (t) => 0.76 + 1.9 * wrap(t),
            y: (t) => -1.36 - wrap(t) - 1.31 * arc(wrap(t)),
            width: 1.02,
            rotation: (t) => wrap(t) * 9.41,
            opacity: (t) => 1 - turn(t),
          },
          ...[0, 1, 2].map((i): WorldSceneTrack => {
            const a = (t: number) => t * 4.3 + i * 2.094;
            return {
              kind: 'sprite',
              image: props.fateCord,
              x: (t) => 2.66 + 0.42 * Math.sin(a(t)),
              y: (t) => -1.96 - 0.41 * i + 0.22 * Math.cos(a(t)),
              width: 1.43,
              rotation: (t) => Math.sin(a(t)) * 0.31,
              opacity: (t) => wrap(t) * (1 - turn(t)),
              depth: 0.24,
            };
          }),
          effect(lightningSprite, { start: 2.47, duration: 1.39, x: 2.71, y: -4.08, width: 4.81 }),
          effect(formationSupportSprite, {
            start: 3.47,
            duration: 1.94,
            x: 2.73,
            y: -2.01,
            width: resonant ? 5.25 : 4.29,
          }),
          {
            kind: 'sprite',
            image: props.seal,
            x: (t) => 2.69 - 1.87 * take(t),
            y: (t) => -2.34 + 0.88 * take(t) - 0.77 * arc(take(t)),
            width: (t) => 1.38 * turn(t),
            rotation: (t) => turn(t) * 6.28,
          },
        ];
      },
    },
    complete(outcomes.seal, 'Made a lightning seal from spider silk'),
  ],
};
