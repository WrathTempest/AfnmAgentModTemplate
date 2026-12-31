import type { WorldScene } from '../../../../../types/worldScene';
import { originSpindle } from '../../../../vfx/materials/origin-spindle';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const antidoteScene: WorldScene = {
  id: 'infested-antidote',
  inputs: traveller(
    [callings.healer, callings.seeker],
    signs.medicine,
    clue('infested-antidote', signs.medicine, (p) => p.item === 'dew'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Drawing moth venom out of a grazer',
      duration: 8.6,
      reach: 4.6,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.medicine(person);
        const kneel = windowed(0.5, 6.13);
        const drain = smoothStep(2.1, 4.52);
        const bound = smoothStep(5.31, 7.73);
        const x = (t: number) => 2.83 + 1.67 * bound(t);
        return [
          actor({
            pose: (t) => (t < 0.53 || t > 7.7 ? 'idle' : 'support'),
            x: (t) => 0.53 * kneel(t),
            y: 0,
            lean: (t) => 0.18 * kneel(t),
            crouch: (t) => 0.77 * kneel(t),
          }),
          { kind: 'shadow', x, y: 0, width: 2.43, opacity: (t) => 0.5 * (1 - bound(t)) },
          {
            kind: 'sprite',
            image: (t) => (drain(t) < 0.77 ? props.woundedGrazer : props.grazer),
            x,
            y: (t) => -1.12 - 1.04 * arc(bound(t)),
            width: 2.68,
            rotation: (t) => 0.07 * (1 - drain(t)),
            opacity: windowed(0.21, 7.68),
            depth: -0.23,
          },
          {
            kind: 'sprite',
            image: props.needle,
            x: 2.14,
            y: -1.35,
            width: (t) => 0.99 + drain(t) * 0.39,
            rotation: (t) => 0.85 + drain(t),
            opacity: windowed(0.92, 4.82),
          },
          {
            kind: 'sprite',
            image: equipment.vial(person),
            x: 1.29,
            y: -1.04,
            width: 1.06,
            rotation: -0.23,
            opacity: windowed(1.63, 6.02),
          },
          effect(originSpindle, {
            start: 1.94,
            duration: 2.48,
            x: 2.02,
            y: -1.36,
            width: 1.97,
            facing: 'backward',
          }),
          effect(resonant ? goldburstSprite : supportQiSprite, {
            start: 3.89,
            duration: 1.92,
            x: 2.69,
            y: -1.51,
            width: 4.83,
          }),
          {
            kind: 'sprite',
            image: equipment.remedy(person),
            x: 0.84,
            y: -1.57,
            width: 1.31,
            opacity: windowed(5.76, 8.28),
          },
        ];
      },
    },
    complete(outcomes.medicine, 'Saved a grazer from roostmoth venom'),
  ],
};
