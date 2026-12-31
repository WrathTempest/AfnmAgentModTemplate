import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { lightningSprite } from '../../../../vfx/sprites/lightning';
import * as callings from '../shared/callings';
import { ease, pulse, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const archerScene: WorldScene = {
  id: 'sky-archer',
  inputs: traveller([callings.warden, callings.sword, callings.outlaw], signs.mastery),
  steps: [
    {
      kind: 'animation',
      activity: 'Snaring a cloud with three arrows',
      duration: 7.1,
      reach: 4.4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.mastery(person);
        const loose = (t: number) =>
          pulse(t, 0.64, 1.21, 1.76) + pulse(t, 1.74, 2.22, 2.74) + pulse(t, 2.71, 3.24, 3.86);
        const fold = smoothStep(4.39, 6.44);
        return [
          actor({
            pose: (t) => (loose(t) > 0.52 ? 'offensive' : supportPose(t, 0.21, 6.73)),
            x: (t) => 0.28 * loose(t),
            y: 0,
            lean: (t) => -0.29 * loose(t),
          }),
          {
            kind: 'sprite',
            image: props.smoke,
            x: 2.77,
            y: -3.97,
            width: (t) => 4.15 * (1 - fold(t)),
            rotation: -0.19,
          },
          ...[-1, 0, 1].flatMap((i): WorldSceneTrack[] => {
            const u = (t: number) => ease(t - i, 2.19, 3.34);
            const x = (t: number) => 0.67 + (2.1 + 1.2 * i) * u(t) * (1 - fold(t));
            const y = (t: number) => -1.48 - (3.35 - Math.abs(i) * 1.51) * u(t) * (1 - fold(t));
            return [
              {
                kind: 'sprite',
                image: props.arrow,
                x,
                y,
                width: 1.93,
                rotation: (t) => -3.41 + i * 0.46 + fold(t) * 3.3,
                opacity: windowed(1.76 + i, 6.82),
              },
              effect(goldburstSprite, { start: i + 3.08, duration: 0.67, x, y, width: 2.47 }),
            ];
          }),
          effect(formationSupportSprite, {
            start: 3.57,
            duration: 1.92,
            x: 2.72,
            y: -3.85,
            width: 4.67,
          }),
          ...include(
            resonant,
            effect(lightningSprite, {
              start: 4.19,
              duration: 1.43,
              x: 2.86,
              y: -4.39,
              width: 4.79,
            }),
          ),
        ];
      },
    },
    complete(outcomes.arrow, 'Caught a cloud in an arrow formation'),
  ],
};
