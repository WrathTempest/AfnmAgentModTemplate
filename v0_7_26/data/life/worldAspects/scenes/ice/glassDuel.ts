import type { WorldScene } from '../../../../../types/worldScene';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import { qiAttackSprite } from '../../../../vfx/sprites/qi-attack';
import { steelSprite } from '../../../../vfx/sprites/steel';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { envelope, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, echo, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const glassDuelScene: WorldScene = {
  id: 'ice-glass-duel',
  inputs: traveller(
    [callings.sword, callings.warden, callings.outlaw],
    signs.rival,
    clue('ice-glass-duel', signs.rival, (person) => person.tags.has('advanced')),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Matching a reflection in the ice',
      duration: 7.35,
      reach: 4.6,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.rival(person);
        const appear = smoothStep(0.61, 1.92);
        const lunge = peak(1.92, 2.41, 3.25);
        const recoil = peak(2.36, 2.73, 3.49);
        const strike = peak(3.84, 4.6, 5.53);
        const split = smoothStep(4.73, 5.39);
        const x = (t: number) => -0.89 * recoil(t) + 1.04 * strike(t);
        return [
          actor({
            pose: (t) =>
              recoil(t) > 0.37 ? 'hit' : strike(t) > 0.37 ? 'offensive' : supportPose(t, 0.5, 6.37),
            x,
            y: 0,
            lean: (t) => 0.23 * x(t),
            crouch: (t) => 0.32 * recoil(t),
          }),
          {
            kind: 'sprite',
            image: props.iceShard,
            x: 3.01,
            y: -1.23,
            width: 2.57,
            rotation: -0.14,
            opacity: (t) => 1 - appear(t),
            depth: -0.31,
          },
          echo({
            pose: (t) => (strike(t) > 0.78 ? 'hit' : lunge(t) > 0.41 ? 'offensive' : 'support'),
            x: (t) => 3.01 - 1.03 * lunge(t) + 0.71 * split(t),
            y: -0.08,
            opacity: (t) => appear(t) * (1 - split(t)) * (resonant ? 0.97 : 0.71),
            facing: 'backward',
          }),
          {
            kind: 'sprite',
            image: equipment.sword(person),
            x: (t) => 2.26 - 1.18 * lunge(t),
            y: -1.68,
            width: 1.93,
            rotation: (t) => 0.49 - 0.53 * lunge(t),
            opacity: (t) => appear(t) * (1 - split(t)),
          },
          {
            kind: 'sprite',
            image: equipment.sword(person),
            x: (t) => x(t) + 0.77,
            y: (t) => -1.58 - 0.28 * recoil(t),
            width: 2.02,
            rotation: (t) => -3.45 + strike(t),
            opacity: envelope(1.43, 2, 5.51, 6.39),
          },
          effect(steelSprite, {
            start: 2.07,
            duration: 1.03,
            x: 1.02,
            y: -1.86,
            width: 3.95,
            facing: 'backward',
          }),
          effect(goldburstSprite, { start: 2.32, duration: 0.93, x: 0.73, y: -1.72, width: 3.31 }),
          effect(qiAttackSprite, { start: 4.23, duration: 1.04, x: 2.11, y: -1.56, width: 4.82 }),
          effect(prismHitSprite, { start: 4.68, duration: 1.57, x: 3.14, y: -1.72, width: 5.14 }),
        ];
      },
    },
    complete(outcomes.trial, 'Defeated a reflection that struck first'),
  ],
};
