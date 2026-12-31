import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import { steelSprite } from '../../../../vfx/sprites/steel';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { hold, peak, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { actor, echo, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const parryScene: WorldScene = {
  id: 'illusion-parry',
  inputs: traveller(
    [callings.sword, callings.outlaw, callings.warden],
    signs.blade,
    clue('illusion-parry', signs.blade, signs.blade),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Parrying a delayed sword stroke',
      duration: 8.1,
      reach: 4.8,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.blade(person);
        const first = peak(1.36, 1.91, 2.68);
        const reply = peak(2.87, 3.4, 4.19);
        const finish = peak(4.86, 5.61, 6.65);
        const x = (t: number) => 1.12 * first(t) - 0.41 * reply(t) + 1.52 * finish(t);
        const foe = (t: number) => 3.91 - 1.04 * reply(t) + 0.42 * finish(t);
        return [
          actor({
            pose: (t) => (first(t) + finish(t) > 0.47 ? 'offensive' : supportPose(t, 0.46, 7.49)),
            x,
            y: 0,
            lift: (t) => 0.63 * finish(t),
            lean: (t) => 0.21 * (first(t) + finish(t)) - 0.21 * reply(t),
          }),
          echo({
            pose: (t) => (reply(t) > 0.41 ? 'offensive' : finish(t) > 0.42 ? 'hit' : 'support'),
            x: foe,
            y: -0.23,
            opacity: (t) => hold(t, 0.38, 6.71) * 0.76,
          }),
          {
            kind: 'sprite',
            image: equipment.sword(person),
            x: (t) => x(t) + 0.95,
            y: (t) => -1.86 - 0.37 * finish(t),
            width: 1.97,
            rotation: (t) => -3.18 + 1.24 * (first(t) + finish(t)),
            opacity: windowed(0.25, 7.31),
          },
          {
            kind: 'sprite',
            image: equipment.sword(person),
            x: (t) => foe(t) - 0.85,
            y: -1.88,
            width: 1.97,
            rotation: (t) => 0.85 - 1.24 * reply(t),
            opacity: (t) => hold(t, 0.83, 6.11) * 0.68,
          },
          ...[1.61, 3.09, 5.22].map((at): WorldSceneTrack => {
            return effect(steelSprite, {
              start: at,
              duration: 0.94,
              x: 2.11,
              y: -1.91,
              width: 4.79,
              facing: at === 3.09 ? 'backward' : 'forward',
            });
          }),
          effect(prismHitSprite, { start: 5.41, duration: 1.71, x: 3.93, y: -1.86, width: 4.81 }),
          ...include(
            resonant,
            echo({
              pose: 'offensive',
              x: 0.53,
              y: -0.37,
              opacity: (t) => 0.51 * finish(t),
              facing: 'forward',
              lift: 0.65,
            }),
          ),
        ];
      },
    },
    complete(outcomes.trial, 'Beat a reflection to the last stroke'),
  ],
};
