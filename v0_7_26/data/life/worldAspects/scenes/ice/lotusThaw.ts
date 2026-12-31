import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, ease, envelope, fadeOut, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const lotusThawScene: WorldScene = {
  id: 'ice-lotus-thaw',
  inputs: traveller(
    [callings.healer, callings.seeker, callings.scribe],
    signs.pearl,
    clue('ice-lotus-thaw', signs.pearl, (person) => person.item === 'pearl'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Focusing sunlight through a glacier pearl',
      duration: 7.45,

      tracks({ participants: { traveller: person } }) {
        const resonant = signs.pearl(person);
        const lift = envelope(0.46, 2.15, 4.84, 5.62);
        const melt = smoothStep(2.68, 4.64);
        const pick = smoothStep(5.47, 6.77);
        const reach = (t: number) => arc(pick(t));
        const sway = (t: number) => lift(t) * 0.26 * Math.sin(t * 3);
        return [
          actor({
            pose: (t) => supportPose(t, 0.35, 6.99),
            x: (t) => 0.68 * reach(t) - 0.28 * lift(t),
            y: 0,
            lean: (t) => 0.23 * reach(t) - 0.11 * lift(t),
            crouch: (t) => 0.55 * reach(t),
          }),
          { kind: 'shadow', x: 1.98, y: 0, width: 2.32, opacity: (t) => 0.44 * (1 - pick(t)) },
          {
            kind: 'sprite',
            image: equipment.herb(person),
            x: (t) => 1.98 - 1.21 * pick(t),
            y: (t) => -0.58 - 0.27 * melt(t) - 0.59 * pick(t) - 0.34 * reach(t),
            width: (t) => 0.79 + 0.77 * melt(t),
            rotation: (t) => 0.21 * pick(t),
            opacity: fadeOut(6.81, 7.4),
          },
          ...[-1, 1].map((d): WorldSceneTrack => {
            return {
              kind: 'sprite',
              image: props.iceShard,
              x: 1.98 + 0.42 * d,
              y: (t) => -0.7 + 0.37 * melt(t),
              width: (t) => 1.38 * (1 - melt(t)),
              rotation: d * 0.31,
              opacity: 0.92,
              depth: 0.24,
            };
          }),
          {
            kind: 'sprite',
            image: props.pearl,
            x: (t) => 0.73 + 1.22 * lift(t) + sway(t),
            y: (t) => -1.3 - 2.53 * lift(t),
            width: 1.21,
            opacity: envelope(0.28, 0.82, 5.12, 5.67),
          },
          ...[0, 1, 2, 3, 4].map((i): WorldSceneTrack => {
            const u = (t: number) => ease(t - 0.29 * i, 1.99, 3.55);
            return {
              kind: 'sprite',
              image: props.amber,
              x: (t) => 1.97 + sway(t) * (1 - u(t)),
              y: (t) => -3.44 + 2.42 * u(t),
              width: (t) => 0.49 * arc(u(t)),
              rotation: -0.76,
              depth: 0.28,
            };
          }),
          ...include(
            resonant,
            effect(goldburstSprite, { start: 2.01, duration: 1.7, x: 1.96, y: -3.83, width: 3.98 }),
          ),
          effect(petalsSprite, { start: 3.86, duration: 2.04, x: 1.98, y: -1.31, width: 4.46 }),
        ];
      },
    },
    complete(outcomes.herb, 'Thawed a lotus without scorching the roots'),
  ],
};
