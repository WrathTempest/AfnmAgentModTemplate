import type { WorldScene } from '../../../../../types/worldScene';
import { kongyu } from '../../../../monsters/meridianOpening/kongyu';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { windSprite } from '../../../../vfx/sprites/wind';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const kongyuScene: WorldScene = {
  id: 'sky-kongyu',
  inputs: traveller([callings.warden, callings.healer, callings.seeker], signs.beast),
  steps: [
    {
      kind: 'animation',
      activity: 'Feeding a Kongyu above the island',
      duration: 8.3,
      reach: 5,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.beast(person);
        const toss = smoothStep(0.62, 2.46);
        const dive = smoothStep(1.03, 2.73);
        const soar = smoothStep(3.31, 5.94);
        const take = smoothStep(6.26, 7.57);
        const x = (t: number) => 4.43 - 1.72 * dive(t) - 2.81 * soar(t);
        const drop = smoothStep(3.18, 5.51);
        return [
          actor({
            pose: (t) => (arc(toss(t)) > 0.56 ? 'offensive' : supportPose(t, 0.38, 7.92)),
            x: (t) => 0.42 * arc(toss(t)) + 0.62 * arc(take(t)),
            y: 0,
            lean: (t) => -0.22 * arc(dive(t)),
            crouch: (t) => 0.41 * arc(take(t)),
          }),
          { kind: 'shadow', x: 1.61, y: 0, width: 2.22, opacity: (t) => 0.4 * (1 - take(t)) },
          {
            kind: 'sprite',
            image: props.basket,
            x: 1.61,
            y: -0.56,
            width: 1.83,
            opacity: (t) => 1 - take(t),
          },
          {
            kind: 'figure',
            image: kongyu.image,
            x,
            y: -0.31,
            height: 2.64,
            opacity: windowed(0.37, 5.94, 0.92),
            facing: 'backward',
            lift: (t) => 3.64 - 2.31 * dive(t) + 3.37 * soar(t),
          },
          {
            kind: 'sprite',
            image: equipment.herb(person),
            x: (t) => 0.72 + 1.29 * toss(t),
            y: (t) => -1.48 - 1.08 * toss(t) - 1.91 * arc(toss(t)),
            width: 1.08,
            rotation: (t) => toss(t) * 5,
            opacity: windowed(0.27, 2.57),
          },
          {
            kind: 'sprite',
            image: props.pearl,
            x: (t) => 2.71 - 1.1 * drop(t) - 0.86 * take(t),
            y: (t) => -2.27 + 1.33 * drop(t) - 0.52 * take(t) - 1.37 * arc(drop(t)),
            width: 0.93,
            opacity: windowed(3, 7.93),
          },
          effect(windSprite, {
            start: 3.43,
            duration: 1.57,
            x: 1.94,
            y: -3.11,
            width: 4.35,
            facing: 'backward',
          }),
          ...include(
            resonant,
            effect(goldburstSprite, {
              start: 5.28,
              duration: 1.07,
              x: 1.62,
              y: -0.97,
              width: 3.37,
            }),
          ),
        ];
      },
    },
    complete(outcomes.pearl, 'Caught a pearl dropped by a Kongyu', 'sky-nest'),
  ],
};
