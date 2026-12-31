import type { WorldScene } from '../../../../../types/worldScene';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import * as callings from '../shared/callings';
import { arc, ease, mix, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, cord, effect } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const seamCacheScene: WorldScene = {
  id: 'stitchwork-seam-cache',
  inputs: traveller(
    [callings.outlaw, callings.smith, callings.seeker],
    signs.ore,
    clue('stitchwork-seam-cache', signs.ore, (person) => person.tags.has('ward')),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Fishing a gem from the sealed crack',
      duration: 6.5,
      reach: 3.8,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.ore(person);
        const toss = smoothStep(0.56, 1.67);
        const snag = peak(1.67, 2.64, 3.22);
        const tug = smoothStep(3.06, 4.17);
        const take = smoothStep(4.44, 5.77);
        const x = (t: number) => 0.49 * arc(toss(t)) - 0.57 * arc(tug(t));
        const hookX = (t: number) => mix(0.77 + 1.71 * toss(t), 0.71, take(t));
        const hookY = (t: number) =>
          -1.38 + 0.94 * toss(t) - 1.94 * arc(toss(t)) - 2.64 * tug(t) + 1.61 * take(t);
        return [
          actor({
            pose: (t) => (t < 0.3 || t > 6.07 ? 'idle' : snag(t) > 0.62 ? 'hit' : 'support'),
            x,
            y: 0,
            lift: (t) => 0.29 * arc(tug(t)),
            lean: (t) => -0.31 * arc(tug(t)) + 0.19 * snag(t),
            crouch: (t) => 0.36 * snag(t),
          }),
          { kind: 'shadow', x: 2.48, y: 0, width: 2.12 },
          {
            kind: 'sprite',
            image: props.cracks,
            x: 2.48,
            y: -0.49,
            width: 2.23,
            rotation: 0.4,
          },
          {
            kind: 'sprite',
            image: props.spool,
            x: (t) => x(t) + 0.69,
            y: -1.35,
            width: 0.94,
            rotation: (t) => 6 * (toss(t) + tug(t)),
            opacity: (t) => 1 - take(t),
          },
          cord({
            fromX: (t) => x(t) + 0.7,
            fromY: -1.35,
            toX: hookX,
            toY: hookY,
            opacity: (t) => 1 - take(t),
          }),
          {
            kind: 'sprite',
            image: props.collar,
            x: hookX,
            y: hookY,
            width: 0.91,
            rotation: 0.28,
            opacity: (t) => toss(t) - take(t),
          },
          effect(goldburstSprite, { start: 2.45, duration: 1.1, x: 2.48, y: -0.65, width: 3.69 }),
          {
            kind: 'sprite',
            image: props.ruby,
            x: hookX,
            y: (t) => hookY(t) + 0.22,
            width: (t) => (resonant ? 1.36 : 1.12) * ease(t, 3, 3.75),
            rotation: (t) => arc(tug(t)) * 2,
          },
          effect(cinderHitSprite, { start: 3.04, duration: 1.28, x: 2.48, y: -1, width: 3.62 }),
        ];
      },
    },
    complete(outcomes.ruby, 'Pulled a ruby out of the slate'),
  ],
};
