import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { steelSprite } from '../../../../vfx/sprites/steel';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const weldScene: WorldScene = {
  id: 'tempering-weld',
  inputs: traveller(
    [callings.smith, callings.sword, callings.outlaw],
    signs.broken,
    clue('tempering-weld', signs.broken, (person) => person.item === 'ruby'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Welding a chipped edge with ruby dust',
      duration: 7.61,
      reach: 3.84,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.broken(person);
        const crush = smoothStep(0.66, 1.71);
        const heat = windowed(1.33, 5.72, 1.06);
        const lunge = peak(2.76, 3.64, 4.26);
        const lift = smoothStep(4.86, 6.37);
        return [
          actor({
            pose: (t) => (lunge(t) > 0.34 ? 'offensive' : supportPose(t, 0.38, 7.12)),
            x: (t) => 0.45 * arc(crush(t)) + 0.72 * lunge(t),
            y: 0,
            lean: (t) => 0.26 * lunge(t) - 0.15 * arc(lift(t)),
            crouch: (t) => 0.44 * arc(crush(t)),
          }),
          { kind: 'shadow', x: 1.97, y: 0, width: 3, opacity: (t) => 0.39 * (1 - lift(t)) },
          {
            kind: 'sprite',
            image: equipment.sword(person),
            x: (t) => 1.94 - 0.95 * lift(t),
            y: (t) => -0.62 - 1.64 * lift(t) - 0.36 * arc(lift(t)),
            width: 2.51,
            rotation: (t) => -2.35 - 1.28 * lift(t),
          },
          {
            kind: 'sprite',
            image: props.cracks,
            x: 1.98,
            y: -0.42,
            width: 2.76,
            opacity: (t) => (1 - lift(t)) * 0.92,
            depth: -0.22,
          },
          {
            kind: 'sprite',
            image: props.ruby,
            x: (t) => 0.67 + 0.74 * crush(t),
            y: (t) => -1.61 - 0.32 * crush(t),
            width: (t) => 1.07 * (1 - crush(t)),
            rotation: (t) => crush(t) * 3,
          },
          ...[0, 1, 2, 3].map((i): WorldSceneTrack => {
            const u = smoothStep(1.38 + 0.23 * i, 2.36 + 0.23 * i);
            return {
              kind: 'sprite',
              image: props.ruby,
              x: (t) => 1.18 + u(t) * i * 0.53,
              y: (t) => -1.93 + 1.29 * u(t) - 0.69 * arc(u(t)),
              width: 0.47,
              rotation: (t) => -2 * u(t),
              opacity: (t) => heat(t) * (1 - lunge(t)),
              depth: 0.25,
            };
          }),
          ...[2.47, 3.48].map((at): WorldSceneTrack => {
            return effect(cinderHitSprite, {
              start: at,
              duration: 1.43,
              x: at - 0.96,
              y: -0.89,
              width: 2.36,
            });
          }),
          effect(goldburstSprite, { start: 3.39, duration: 1.3, x: 2.18, y: -0.77, width: 4.18 }),
          ...include(
            resonant,
            effect(steelSprite, { start: 5.24, duration: 1.69, x: 1.76, y: -2.22, width: 4.72 }),
          ),
        ];
      },
    },
    complete(outcomes.repair, 'Restored a blade over an annealing seam'),
  ],
};
