import type { WorldScene } from '../../../../../types/worldScene';
import { monsoonGeyser } from '../../../../vfx/materials/monsoon-geyser';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import * as callings from '../shared/callings';
import { arc, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const titheScene: WorldScene = {
  id: 'heartland-tithe',
  inputs: traveller(
    [callings.courier, callings.seeker, callings.healer],
    signs.pearl,
    clue('heartland-tithe', signs.pearl, (person) => person.item === 'pearl'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Offering a pearl to a river spirit',
      duration: 8.6,
      reach: 4.5,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.pearl(person);
        const bow = windowed(0.69, 7.42, 1.25);
        const rise = windowed(1.59, 7.63, 1.42);
        const trade = smoothStep(2.66, 4.02);
        const reward = smoothStep(4.42, 6.75);
        return [
          actor({
            pose: (t) => (bow(t) ? 'support' : 'idle'),
            x: (t) => 0.39 * arc(trade(t)),
            y: 0,
            lean: (t) => 0.33 * bow(t),
            crouch: (t) => 0.53 * bow(t),
          }),
          {
            kind: 'sprite',
            image: props.bowl,
            x: 1.37,
            y: -0.47,
            width: 1.66,
            opacity: windowed(0.37, 8.29),
          },
          {
            kind: 'sprite',
            image: props.riverSpirit,
            x: 3.38,
            y: (t) => -0.84 - 1.27 * rise(t) + 0.16 * Math.sin(t * 3),
            width: (t) => 2.47 * rise(t),
            rotation: (t) => 0.11 * Math.sin(t * 2),
            opacity: rise,
            depth: -0.08,
          },
          effect(monsoonGeyser, { start: 1.12, duration: 2.12, x: 3.31, y: -1.4, width: 3.08 }),
          {
            kind: 'sprite',
            image: props.pearl,
            x: (t) => 1.37 + 1.85 * trade(t),
            y: (t) => -0.82 - 1.81 * trade(t) - 1.21 * arc(trade(t)),
            width: 1.05,
            opacity: windowed(0.83, 4.33),
            depth: 0.19,
          },
          {
            kind: 'sprite',
            image: props.jade,
            x: (t) => 3.26 - 1.89 * reward(t),
            y: (t) => -2.66 + 1.76 * reward(t) - 2.08 * arc(reward(t)),
            width: 1.13,
            rotation: (t) => 5.8 * reward(t),
            opacity: windowed(4.08, 7.96),
            depth: 0.22,
          },
          ...include(
            resonant,
            effect(inscriptionSprite, {
              start: 5.64,
              duration: 1.91,
              x: 1.51,
              y: -1.92,
              width: 3.63,
            }),
          ),
        ];
      },
    },
    complete(outcomes.jade, 'Received a river spirit’s jade'),
  ],
};
