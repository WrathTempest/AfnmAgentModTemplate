import type { WorldScene } from '../../../../../types/worldScene';
import { qiAttackSprite } from '../../../../vfx/sprites/qi-attack';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const stagScene: WorldScene = {
  id: 'heartland-stag',
  inputs: traveller(
    [callings.healer, callings.warden],
    signs.medicine,
    clue('heartland-stag', signs.medicine, (person) => person.item === 'herb'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Pulling a thorn from a stag’s flank',
      duration: 8.2,
      reach: 4.8,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.medicine(person);
        const tend = windowed(0.44, 5.28, 0.98);
        const pull = smoothStep(2.18, 3.26);
        const leap = smoothStep(5.05, 7.18);
        const x = (t: number) => 2.69 + 1.87 * leap(t);
        const y = (t: number) => -1.16 - 0.47 * pull(t) - 1.41 * arc(leap(t));
        const deer = windowed(0.04, 7.13, 0.61);
        const u = smoothStep(5.35, 7.37);
        return [
          actor({
            pose: (t) => supportPose(t, 0.28, 7.59),
            x: (t) => 1.09 * tend(t) - 0.81 * arc(pull(t)),
            y: 0,
            lean: (t) => 0.16 * tend(t) - 0.28 * arc(pull(t)),
            crouch: (t) => 0.42 * tend(t),
          }),
          { kind: 'shadow', x, y: 0, width: 3.31, opacity: (t) => 0.39 * deer(t) },
          {
            kind: 'sprite',
            image: props.grazer,
            x,
            y,
            width: 3.24,
            rotation: (t) => -0.21 * (1 - pull(t)) - 0.17 * arc(leap(t)),
            opacity: deer,
            depth: -0.26,
          },
          {
            kind: 'sprite',
            image: props.needle,
            x: (t) => 2.06 - 0.95 * pull(t),
            y: (t) => -1.15 - 1.67 * pull(t),
            width: 1.51,
            rotation: (t) => -0.72 + 4 * pull(t),
            opacity: windowed(0.43, 3.78),
            depth: 0.19,
          },
          {
            kind: 'sprite',
            image: equipment.herb(person),
            x: 1.91,
            y: -1.28,
            width: 1.23,
            rotation: 0.39,
            opacity: windowed(3.41, 5.12),
          },
          effect(supportQiSprite, { start: 3.31, duration: 2.27, x: 2.72, y: -1.66, width: 5.16 }),
          {
            kind: 'sprite',
            image: props.dew,
            x: (t) => 2.98 - 2.17 * u(t),
            y: (t) => -2.74 + 1.24 * u(t) - 1.87 * arc(u(t)),
            width: 1.04,
            rotation: u,
            opacity: windowed(5.14, 7.98),
          },
          ...include(
            resonant,
            effect(qiAttackSprite, { start: 6.93, duration: 1.04, x: 0.86, y: -1.47, width: 2.87 }),
          ),
        ];
      },
    },
    complete(outcomes.dew, 'Freed the stag and gathered healing dew'),
  ],
};
