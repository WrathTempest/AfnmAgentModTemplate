import type { WorldScene } from '../../../../../types/worldScene';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import * as callings from '../shared/callings';
import { arc, envelope, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, cord, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const silkFerryScene: WorldScene = {
  id: 'stitchwork-silk-ferry',
  inputs: traveller(
    [callings.courier, callings.scribe, callings.outlaw],
    signs.parcel,
    clue('stitchwork-silk-ferry', signs.parcel, (person) => person.item === 'knot'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Sending a love knot down the ridge line',
      duration: 7.45,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.parcel(person);
        const send = smoothStep(1.22, 3.11);
        const reply = smoothStep(4.18, 6.23);
        const push = peak(0.78, 1.31, 2.14);
        const reach = peak(5.29, 6.19, 6.9);
        const swap = smoothStep(3.25, 4.1);
        const x = (t: number) => 0.72 + 2.57 * (send(t) - reply(t));
        const y = (t: number) => -1.38 - 0.6 * (send(t) - reply(t));
        return [
          actor({
            pose: (t) => (push(t) > 0.44 ? 'offensive' : supportPose(t, 0.31, 6.84)),
            x: (t) => 0.33 * push(t) + 0.47 * reach(t),
            y: 0,
            lean: (t) => 0.21 * (push(t) + reach(t)),
          }),
          { kind: 'shadow', x: 3.29, y: 0, width: 1.92 },
          {
            kind: 'sprite',
            image: props.ledge,
            x: 3.29,
            y: -0.71,
            width: 1.62,
          },
          {
            kind: 'sprite',
            image: props.fork,
            x: 3.29,
            y: -1.85,
            width: 1.43,
            depth: -0.14,
          },
          cord({
            fromX: 0.71,
            fromY: -1.97,
            toX: 3.29,
            toY: -2.59,
            opacity: envelope(0.33, 0.87, 6.17, 7.01),
          }),
          {
            kind: 'sprite',
            image: props.fateKnot,
            x,
            y,
            width: 0.93,
            rotation: (t) => 0.25 * Math.sin(t * 5),
            opacity: (t) => 1 - swap(t),
          },
          {
            kind: 'sprite',
            image: props.tally,
            x,
            y,
            width: 0.79,
            rotation: (t) => 0.22 * arc(reply(t)),
            opacity: swap,
          },
          effect(goldburstSprite, { start: 3.08, duration: 1.39, x: 3.21, y: -2.29, width: 3.11 }),
          ...include(
            resonant,
            effect(inscriptionSprite, {
              start: 5.81,
              duration: 1.26,
              x: 0.77,
              y: -1.72,
              width: 3.29,
            }),
          ),
        ];
      },
    },
    complete(outcomes.tally, 'Received a jade tally in answer'),
  ],
};
