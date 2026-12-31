import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { windSprite } from '../../../../vfx/sprites/wind';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, beats, ease, envelope } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, cord, effect, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const tripwireScene: WorldScene = {
  id: 'stitchwork-tripwire',
  inputs: traveller(
    [callings.sword, callings.outlaw, callings.warden],
    signs.blade,
    clue('stitchwork-tripwire', signs.blade, signs.blade),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Leaping the sword school’s cutting cords',
      duration: 6.47,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.blade(person);
        const run = envelope(0.83, 2.54, 3.66, 5.38);
        const leap = (t: number) => arc(ease(t, 1.08, 2.28)) + arc(ease(t, 3.89, 5.13));
        const land = beats([2.27, 2.47, 2.98], [5.12, 5.36, 5.82]);
        const y = (t: number) => -1.14 - 0.21 * Math.sin(t * 4);
        return [
          actor({
            pose: (t) => (leap(t) > 0.47 ? 'offensive' : run(t) > 0.02 ? 'support' : 'idle'),
            x: (t) => 2.94 * run(t),
            y: 0,
            lift: (t) => 2.4 * leap(t),
            lean: (t) => 0.21 * leap(t),
            facing: (t) => (t > 2.88 && t < 5.67 ? 'backward' : 'forward'),
            crouch: (t) => 0.51 * land(t),
          }),
          ...[-1, 1].flatMap((sign): WorldSceneTrack[] => {
            const x = 1.49 + sign * 0.61;
            return [
              { kind: 'shadow', x, y: 0.22 * sign, width: 1.13 },
              {
                kind: 'sprite',
                image: equipment.sword(person),
                x,
                y: -1.06 + 0.22 * sign,
                width: 1.65,
                rotation: -0.78,
                depth: 0.21 * sign - 0.02,
              },
              {
                kind: 'sprite',
                image: props.stone,
                x,
                y: -0.25 + 0.22 * sign,
                width: 0.86,
                depth: 0.22 * sign,
              },
            ];
          }),
          cord({ fromX: 0.88, fromY: (t) => y(t) - 0.57, toX: 2.1, toY: (t) => y(t) + 0.57 }),
          ...include(
            resonant,
            cord({ fromX: 0.88, fromY: (t) => y(t) + 0.32, toX: 2.1, toY: (t) => y(t) - 0.32 }),
          ),
          ...[1.24, 4.09].map((at): WorldSceneTrack => {
            return effect(windSprite, {
              start: at,
              duration: 1.26,
              x: 1.41,
              y: -1.12,
              width: 4.53,
              facing: at < 2 ? 'forward' : 'backward',
            });
          }),
          effect(goldburstSprite, { start: 5.23, duration: 1.12, x: 0.42, y: -1.27, width: 3.56 }),
        ];
      },
    },
    complete(outcomes.trial, 'Cleared the school’s cutting cords'),
  ],
};
