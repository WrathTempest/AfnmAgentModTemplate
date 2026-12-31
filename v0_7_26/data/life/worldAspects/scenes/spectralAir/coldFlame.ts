import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { frostSprite } from '../../../../vfx/sprites/frost';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, mix, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, gust, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const coldFlameScene: WorldScene = {
  id: 'spectralAir-cold-flame',
  inputs: traveller(
    [callings.smith, callings.healer],
    signs.medicine,
    clue('spectralAir-cold-flame', signs.medicine, (person) => person.item === 'dew'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Cooling a furnace with a single breath',
      duration: 6.85,
      reach: 3.61,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.medicine(person);
        const add = smoothStep(0.4, 1.59);
        const inhale = peak(1.84, 2.68, 3.24);
        const blow = peak(2.79, 3.49, 4.37);
        const cool = smoothStep(3.41, 4.52);
        const lift = smoothStep(4.29, 5.24);
        const take = smoothStep(5.38, 6.39);
        return [
          actor({
            pose: (t) => (blow(t) > 0.47 ? 'offensive' : supportPose(t, 0.22, 6.5)),
            x: (t) => -0.36 * inhale(t) + 0.31 * blow(t),
            y: 0,
            lean: (t) => 0.23 * blow(t) - 0.27 * inhale(t),
            crouch: (t) => 0.3 * blow(t),
          }),
          { kind: 'shadow', x: 2.19, y: 0, width: 2.78, opacity: (t) => 0.45 * (1 - take(t)) },
          {
            kind: 'sprite',
            image: equipment.cauldron(person),
            x: 2.19,
            y: -1.07,
            width: 2.28,
            rotation: (t) => 0.07 * Math.sin(t * 21) * blow(t),
            opacity: (t) => 1 - take(t),
          },
          {
            kind: 'sprite',
            image: props.dew,
            x: (t) => mix(0.71, 2.19, add(t)),
            y: (t) => -1.36 - 1.31 * arc(add(t)),
            width: 0.99,
            opacity: (t) => 1 - add(t),
            depth: -0.05,
          },
          ...[0.86, 1.68, 2.52].map((at): WorldSceneTrack => {
            return effect(cinderHitSprite, {
              start: at,
              duration: 1.42,
              x: 2.19,
              y: -0.67,
              width: 4.32,
            });
          }),
          gust({
            phase: (t) => (t - 2.77) / 1.52,
            x: 1.74,
            y: -1.91,
            facing: 'forward',
            width: 4.8,
          }),
          effect(frostSprite, { start: 3.34, duration: 1.54, x: 2.19, y: -1.3, width: 4.21 }),
          {
            kind: 'sprite',
            image: equipment.remedy(person),
            x: (t) => mix(2.19, 0.74, take(t)),
            y: (t) => -1.32 - 1.9 * lift(t) + 1.78 * take(t),
            width: (t) => 1.25 * cool(t),
            rotation: (t) => 0.08 * Math.sin(t * 7),
            depth: -0.04,
          },
          ...include(
            resonant,
            effect(goldburstSprite, {
              start: 4.94,
              duration: 1.07,
              x: 2.19,
              y: -3.23,
              width: 3.08,
            }),
          ),
        ];
      },
    },
    complete(outcomes.medicine, 'Distilled medicine over a smokeless flame'),
  ],
};
