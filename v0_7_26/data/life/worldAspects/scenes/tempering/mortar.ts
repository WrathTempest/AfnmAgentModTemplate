import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const mortarScene: WorldScene = {
  id: 'tempering-mortar',
  inputs: traveller(
    [callings.healer, callings.smith, callings.seeker],
    signs.medicine,
    clue('tempering-mortar', signs.medicine, (person) => person.item === 'purify'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Grinding magnetic ore into medicine',
      duration: 6.98,
      reach: 3.66,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.medicine(person);
        const grind = windowed(0.84, 4.32, 0.49);
        const a = (t: number) => 6.35 * t;
        const cover = smoothStep(3.47, 4.36);
        const open = smoothStep(4.45, 5.38);
        const take = smoothStep(5.42, 6.58);
        return [
          actor({
            pose: (t) => supportPose(t, 0.32, 6.79),
            x: (t) => 0.44 * grind(t) + 0.09 * grind(t) * Math.cos(a(t)),
            y: 0,
            lean: (t) => 0.22 * grind(t) + 0.06 * grind(t) * Math.sin(a(t)),
            crouch: (t) => 0.47 * grind(t),
          }),
          { kind: 'shadow', x: 1.88, y: 0, width: 2.52, opacity: (t) => 0.41 * (1 - take(t)) },
          {
            kind: 'sprite',
            image: props.bowl,
            x: 1.88,
            y: -0.64,
            width: 2.22,
            opacity: (t) => 1 - take(t),
          },
          {
            kind: 'sprite',
            image: equipment.ore(person),
            x: (t) => 1.92 + 0.26 * grind(t) * Math.sin(a(t)),
            y: -1.11,
            width: (t) => 1.04 * (1 - cover(t)),
            rotation: a,
            depth: 0.21,
          },
          {
            kind: 'sprite',
            image: props.stone,
            x: (t) => 1.78 + 0.49 * grind(t) * Math.cos(a(t)),
            y: (t) => -1.74 + 0.31 * Math.sin(a(t)) * grind(t),
            width: 1.12,
            rotation: a,
            opacity: grind,
            depth: 0.27,
          },
          ...[1.11, 2.06, 3.08].map((at): WorldSceneTrack => {
            return effect(cinderHitSprite, {
              start: at,
              duration: 0.92,
              x: 1.88,
              y: -1.33,
              width: 2.17,
            });
          }),
          {
            kind: 'sprite',
            image: props.lid,
            x: (t) => 1.88 + 1.12 * open(t),
            y: (t) => -1.24 - 0.61 * arc(open(t)),
            width: 1.84,
            rotation: (t) => 2.63 * open(t),
            opacity: (t) => cover(t) - open(t),
            depth: 0.32,
          },
          {
            kind: 'sprite',
            image: equipment.pill(person),
            x: (t) => 1.88 - 1.13 * take(t),
            y: (t) => -0.91 - 1.51 * open(t) + 0.94 * take(t),
            width: (t) => 1.08 * open(t),
            rotation: (t) => 5 * open(t),
          },
          effect(goldburstSprite, {
            start: 4.41,
            duration: 1.36,
            x: 1.89,
            y: -1.67,
            width: resonant ? 4.57 : 3.72,
          }),
        ];
      },
    },
    complete(outcomes.pill, 'Pressed an iron marrow pill'),
  ],
};
