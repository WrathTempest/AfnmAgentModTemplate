import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { jadeConduit } from '../../../../vfx/materials/jade-conduit';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, ease, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const seedScene: WorldScene = {
  id: 'unshaped-seed',
  inputs: traveller(
    [callings.healer, callings.warden],
    signs.medicine,
    clue('unshaped-seed', signs.medicine, (p) => p.item === 'dew'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Rooting a qi herb in barren soil',
      duration: 8.1,
      reach: 3.5,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.medicine(person);
        const sow = windowed(0.51, 3.88);
        const tilt = windowed(1.05, 3.38);
        const sprout = smoothStep(2.51, 4.66);
        const pick = smoothStep(5.55, 7.11);
        const pluck = (t: number) => arc(pick(t));
        return [
          actor({
            pose: (t) => (t < 0.29 || t > 7.5 ? 'idle' : 'support'),
            x: (t) => 0.61 * sow(t) + 0.73 * pluck(t),
            y: 0,
            lean: (t) => 0.23 * (sow(t) + pluck(t)),
            crouch: (t) => 0.7 * (sow(t) + pluck(t)),
          }),
          {
            kind: 'sprite',
            image: props.cracks,
            x: 2.31,
            y: -0.13,
            width: 2.14,
            opacity: windowed(0.22, 7.64),
            depth: -0.42,
          },
          {
            kind: 'sprite',
            image: equipment.vial(person),
            x: (t) => 1.13 + 0.57 * sow(t),
            y: -1.53,
            width: 0.99,
            rotation: (t) => 2.14 * tilt(t),
            opacity: windowed(0.51, 4.12),
          },
          ...[0, 1, 2].flatMap((i): WorldSceneTrack[] => {
            const u = smoothStep(1.48 + i * 0.51, 2.27 + i * 0.51);
            return [
              {
                kind: 'sprite',
                image: props.dew,
                x: (t) => 2.11 + 0.21 * u(t),
                y: (t) => -1.53 + 1.3 * u(t) * u(t),
                width: 0.38,
                opacity: (t) => arc(u(t)),
              },
            ];
          }),
          {
            kind: 'shadow',
            x: 2.33,
            y: 0,
            width: 1.57,
            opacity: (t) => 0.47 * (sprout(t) - pick(t)),
          },
          {
            kind: 'sprite',
            image: equipment.herb(person),
            x: (t) => 2.33 - 1.61 * pick(t),
            y: (t) => -0.27 - 0.57 * sprout(t) - 0.69 * pick(t) - 0.67 * pluck(t),
            width: (t) => 1.91 * sprout(t),
            rotation: (t) => -0.62 * pick(t),
            opacity: (t) => 1 - ease(t, 7.09, 7.73),
          },
          effect(jadeConduit, { start: 2.76, duration: 1.42, x: 2.31, y: -0.29, width: 3.25 }),
          ...include(resonant, {
            kind: 'sprite',
            image: props.blossom,
            x: 2.37,
            y: -1.57,
            width: 1.04,
            rotation: 0.36,
            opacity: windowed(4.33, 6.22),
          }),
          effect(petalsSprite, { start: 5.41, duration: 1.37, x: 2.29, y: -1.12, width: 3.24 }),
        ];
      },
    },
    complete(outcomes.herb, 'Grew a qi herb in a crack in the stone'),
  ],
};
