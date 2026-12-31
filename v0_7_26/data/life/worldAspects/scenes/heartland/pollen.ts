import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, ease, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const pollenScene: WorldScene = {
  id: 'heartland-pollen',
  inputs: traveller(
    [callings.healer, callings.smith, callings.courier],
    signs.medicine,
    clue('heartland-pollen', signs.medicine, (person) => person.item === 'herb'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Distilling nectar in a lotus cup',
      duration: 7.8,
      reach: 3.8,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.medicine(person);
        const stir = windowed(1.04, 4.17, 0.92);
        const transfer = smoothStep(4.34, 6.41);
        return [
          actor({
            pose: (t) => supportPose(t, 0.27, 7.19),
            x: (t) => 0.37 * stir(t),
            y: 0,
            lean: (t) => 0.12 * stir(t),
            crouch: (t) => 0.54 * stir(t),
          }),
          {
            kind: 'shadow',
            x: 1.84,
            y: 0,
            width: 2.64,
            opacity: (t) => 0.39 * (1 - transfer(t)),
          },
          {
            kind: 'sprite',
            image: props.bowl,
            x: 1.84,
            y: -0.58,
            width: 2.18,
            opacity: (t) => 1 - transfer(t),
          },
          ...[0, 1, 2].map((i): WorldSceneTrack => {
            const u = (t: number) => ease(t - i * 0.46, 0.69, 3.23);
            return {
              kind: 'sprite',
              image: props.blossom,
              x: (t) => 1.84 + 1.27 * Math.cos(i * 2 + u(t) * 5.4),
              y: (t) => -3.28 + 2.22 * u(t),
              width: (t) => 1.36 * (1 - u(t)),
              rotation: (t) => u(t) * 6,
              opacity: windowed(0.52, 4),
            };
          }),
          effect(petalsSprite, { start: 2.84, duration: 2.04, x: 1.84, y: -1.63, width: 4.36 }),
          {
            kind: 'sprite',
            image: props.dew,
            x: (t) => 1.8 - 0.99 * transfer(t),
            y: (t) => -0.94 - 0.69 * transfer(t) - 1.75 * arc(transfer(t)),
            width: 1.01,
            rotation: 0.19,
            opacity: windowed(3.64, 6.62),
          },
          {
            kind: 'sprite',
            image: equipment.remedy(person),
            x: 0.83,
            y: -1.35,
            width: 1.03,
            rotation: -0.12,
            opacity: windowed(4.46, 7.51),
            depth: 0.22,
          },
          ...include(
            resonant,
            effect(goldburstSprite, { start: 5.96, duration: 1.39, x: 0.83, y: -1.42, width: 3.4 }),
          ),
        ];
      },
    },
    complete(outcomes.medicine, 'Bottled a crimson dew tonic'),
  ],
};
