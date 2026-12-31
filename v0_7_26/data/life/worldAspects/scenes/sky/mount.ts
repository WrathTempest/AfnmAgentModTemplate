import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { qiAttackSprite } from '../../../../vfx/sprites/qi-attack';
import { windSprite } from '../../../../vfx/sprites/wind';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, ease, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const mountScene: WorldScene = {
  id: 'sky-mount',
  inputs: traveller(
    [callings.sword, callings.courier, callings.outlaw],
    signs.blade,
    clue('sky-mount', signs.blade, signs.blade),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Banking a flying sword through an updraft',
      duration: 8.5,
      reach: 4.9,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.blade(person);
        const rise = windowed(1.13, 7.58, 1.31);
        const turn = smoothStep(2.03, 6.68);
        const bank = (t: number) => Math.sin(2 * Math.PI * turn(t));
        const x = (t: number) => 3.39 * arc(turn(t));
        const y = (t: number) => 0.33 * bank(t);
        const lift = (t: number) => rise(t) * (2.08 + 1.23 * bank(t));
        const draw = windowed(0.24, 8.15, 0.93);
        const pivot = smoothStep(3.98, 4.73);
        return [
          actor({
            pose: (t) => (rise(t) ? 'support' : 'idle'),
            x,
            y,
            lift,
            lean: (t) => -0.32 * bank(t),
            facing: (t) => (turn(t) > 0.5 && turn(t) < 1 ? 'backward' : 'forward'),
            crouch: (t) => 0.51 * Math.abs(bank(t)),
          }),
          {
            kind: 'sprite',
            image: equipment.mount(person),
            x: (t) => x(t) + bank(t) * 0.25,
            y: (t) => y(t) - lift(t) - 0.13,
            width: (t) => 3.96 * draw(t) * (1 - 0.74 * arc(pivot(t))),
            rotation: (t) => 0.19 * bank(t) + (pivot(t) > 0.5 ? Math.PI : 0),
            opacity: draw,
            depth: -0.12,
          },
          ...[0, 1, 2].map((i): WorldSceneTrack => {
            const u = (t: number) => ease(t - i * 0.16, 2.03, 6.68);
            return {
              kind: 'sprite',
              image: props.smoke,
              x: (t) => 3.39 * arc(u(t)),
              y: (t) => -1.95 - 1.23 * Math.sin(2 * Math.PI * u(t)),
              width: 2.36 - i * 0.33,
              rotation: 0.31,
              opacity: (t) => arc(u(t)) * 0.54,
              depth: -0.23,
            };
          }),
          { kind: 'shadow', x: 3.55, y: 0, width: 1.74, opacity: (t) => 0.39 * rise(t) },
          {
            kind: 'sprite',
            image: props.tally,
            x: 3.55,
            y: -0.59,
            width: 0.8,
            opacity: draw,
          },
          effect(windSprite, {
            start: 3.63,
            duration: 1.63,
            x: 3.24,
            y: -1.73,
            width: 5.18,
            facing: 'backward',
          }),
          ...include(
            resonant,
            effect(qiAttackSprite, { start: 6.13, duration: 1.44, x: 0.27, y: -1.11, width: 4.18 }),
          ),
        ];
      },
    },
    complete(outcomes.insight, 'Mastered a tight turn on a flying sword'),
  ],
};
