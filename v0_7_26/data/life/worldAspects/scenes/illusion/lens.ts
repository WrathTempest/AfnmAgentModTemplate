import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { mirrorSprite } from '../../../../vfx/sprites/mirror';
import * as callings from '../shared/callings';
import { arc, ease, fadeOut, mix, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const lensScene: WorldScene = {
  id: 'illusion-lens',
  inputs: traveller([callings.smith, callings.scribe, callings.seeker], signs.ore),
  steps: [
    {
      kind: 'animation',
      activity: 'Focusing three beams through a prism',
      duration: 7.9,
      reach: 4.3,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.ore(person);
        const focus = windowed(0.81, 5.83, 1.72);
        const melt = smoothStep(4.24, 5.61);
        const collect = smoothStep(5.81, 7.17);
        return [
          actor({
            pose: (t) => (t > 3.44 && t < 4.77 ? 'offensive' : supportPose(t, 0.39, 7.51)),
            x: (t) => 0.63 * arc(collect(t)),
            y: 0,
            lean: (t) => 0.23 * focus(t),
          }),
          {
            kind: 'sprite',
            image: props.prism,
            x: 2.76,
            y: -2.11,
            width: 2.46,
            rotation: (t) => 0.31 * (1 - focus(t)),
            opacity: (t) => 1 - melt(t),
          },
          ...[-1, 0, 1].flatMap((i): WorldSceneTrack[] => {
            const x = 2.74 + i * 1.32;
            const y = -3.92 - 0.67 * (1 - Math.abs(i));
            const beam = (t: number) => ease(t - i * 0.43, 2.11, 4.22);
            return [
              {
                kind: 'sprite',
                image: props.gem,
                x,
                y,
                width: 0.87,
                rotation: (t) => focus(t) * 4.19,
                opacity: windowed(0.54, 5.12),
              },
              {
                kind: 'sprite',
                image: props.swordTrail,
                x: (t) => mix(x, 2.76, beam(t)),
                y: (t) => mix(y, -2.13, beam(t)),
                width: 1.73,
                rotation: Math.PI / 2 + i * 0.61,
                opacity: (t) => arc(beam(t)),
              },
            ];
          }),
          effect(mirrorSprite, { start: 3.58, duration: 1.93, x: 2.76, y: -2.19, width: 5.47 }),
          {
            kind: 'sprite',
            image: props.ruby,
            x: (t) => 2.76 - 2.01 * collect(t),
            y: (t) => -2.13 + 0.76 * collect(t) - 0.92 * arc(collect(t)),
            width: (t) => 1.32 * melt(t),
            rotation: (t) => collect(t) * 4.21,
            opacity: fadeOut(7.04, 7.68),
          },
          ...include(
            resonant,
            effect(goldburstSprite, { start: 4.58, duration: 1.43, x: 2.71, y: -2.13, width: 4.2 }),
          ),
        ];
      },
    },
    complete(outcomes.ruby, 'Condensed a ruby from refracted light'),
  ],
};
