import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { gravityPinchSprite } from '../../../../vfx/sprites/gravity-pinch';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { qiAttackSprite } from '../../../../vfx/sprites/qi-attack';
import * as callings from '../shared/callings';
import { arc, hold, mix, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const lastEggScene: WorldScene = {
  id: 'infested-last-egg',
  inputs: traveller(
    [callings.warden, callings.healer, callings.seeker],
    signs.manual,
    clue('infested-last-egg', signs.manual, (p) => p.item === 'tally'),
    signs.noPet,
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Pulling an egg from a sinking nest',
      duration: 8.7,
      reach: 4.4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.manual(person);
        const crumble = smoothStep(1.06, 3.67);
        const leap = smoothStep(2.93, 4.31);
        const catchEgg = windowed(3.79, 5.45);
        const retreat = smoothStep(5.14, 6.92);
        const x = (t: number) => 1.95 * (leap(t) - retreat(t));
        const lift = (t: number) => 1.79 * arc(leap(t)) + 1.22 * arc(retreat(t));
        const held = smoothStep(4.04, 4.98);
        return [
          actor({
            pose: (t) =>
              t < 0.45 || t > 8.14 ? 'idle' : arc(leap(t)) > 0.4 ? 'offensive' : 'support',
            x,
            y: 0,
            lift,
            lean: (t) => 0.22 * catchEgg(t),
            crouch: (t) => 0.72 * catchEgg(t),
          }),
          {
            kind: 'shadow',
            x: 2.88,
            y: 0,
            width: 2.43,
            opacity: (t) => 0.43 * hold(t, 0.21, 6.79),
          },
          {
            kind: 'sprite',
            image: props.cracks,
            x: 2.88,
            y: -0.29,
            width: (t) => 2.18 + 1.86 * crumble(t),
            opacity: windowed(0.36, 7.44),
            depth: -0.3,
          },
          ...[0, 1, 2].flatMap((i): WorldSceneTrack[] => {
            const u = smoothStep(1.18 + i * 0.71, 2.22 + i * 0.71);
            return [
              {
                kind: 'sprite',
                image: props.stone,
                x: 2.16 + 0.74 * i,
                y: (t) => -0.54 + 0.66 * u(t),
                width: 1.13,
                rotation: (t) => 0.75 * u(t),
                opacity: (t) => 1 - u(t),
                depth: -0.18,
              },
              {
                kind: 'effect',
                sheet: gravityPinchSprite,
                phase: u,
                x: 2.16 + 0.74 * i,
                y: -0.38,
                width: 2.7,
              },
            ];
          }),
          {
            kind: 'sprite',
            image: props.egg,
            x: (t) => mix(2.91, x(t) + 0.71, held(t)),
            y: (t) => mix(-1.12 + 0.63 * crumble(t), -1.52 - lift(t) + 0.73 * catchEgg(t), held(t)),
            width: 1.46,
            rotation: (t) => crumble(t) * 0.42 - 0.65 * held(t),
            opacity: windowed(0.32, 8.36),
            depth: 0.23,
          },
          effect(resonant ? inscriptionSprite : qiAttackSprite, {
            start: 4.32,
            duration: 1.87,
            x: 2.65,
            y: -1.06,
            width: 3.66,
          }),
          {
            kind: 'sprite',
            image: props.basket,
            x: 0.67,
            y: -0.96,
            width: 1.89,
            opacity: windowed(6.83, 8.35),
            depth: 0.31,
          },
        ];
      },
    },
    complete(outcomes.egg, 'Saved the last egg in a collapsing nest'),
  ],
};
