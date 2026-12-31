import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import * as callings from '../shared/callings';
import { arc, mix, peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const bearingScene: WorldScene = {
  id: 'tempering-bearing',
  inputs: traveller(
    [callings.smith, callings.scribe, callings.courier],
    signs.ore,
    clue('tempering-bearing', signs.ore, (person) => person.item === 'jade'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Fitting a jade bearing into a flying shield',
      duration: 7.46,
      reach: 3.98,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.ore(person);
        const fit = smoothStep(0.41, 1.67);
        const spin = smoothStep(1.44, 6.58);
        const rise = windowed(1.57, 7.08, 0.98);
        const brace = peak(3.39, 4.08, 5.19);
        const x = (t: number) => 1.87 - 0.31 * brace(t);
        const y = (t: number) => -0.76 - 1.38 * rise(t);
        return [
          actor({
            pose: (t) => (brace(t) > 0.29 ? 'offensive' : supportPose(t, 0.31, 6.84)),
            x: (t) => 0.33 * arc(fit(t)) + 0.42 * brace(t),
            y: 0,
            lean: (t) => 0.24 * brace(t),
            crouch: (t) => 0.53 * arc(fit(t)),
          }),
          {
            kind: 'sprite',
            image: props.disc,
            x,
            y,
            width: 1.92,
            rotation: (t) => spin(t) * Math.PI * 7,
          },
          {
            kind: 'sprite',
            image: props.jade,
            x: (t) => mix(0.72, x(t), fit(t)),
            y: (t) => mix(-1.56, y(t), fit(t)) - 1.22 * arc(fit(t)),
            width: 0.91,
            rotation: (t) => spin(t) * 7,
            depth: 0.22,
          },
          ...[0, 1, 2].flatMap((i): WorldSceneTrack[] => {
            const at = 2.33 + i * 0.61;
            const u = smoothStep(at, at + 0.92);
            const deflect = smoothStep(at + 0.89, at + 1.88);
            return [
              {
                kind: 'sprite',
                image: props.needle,
                x: (t) => 3.93 - 1.51 * u(t) + 1.16 * deflect(t),
                y: (t) => -2.89 + i * 0.64 - 1.94 * deflect(t),
                width: 1.28,
                rotation: (t) => 0.78 - deflect(t) * 1.52,
                opacity: windowed(at, at + 1.87, 0.29),
              },
              effect(goldburstSprite, {
                start: at + 0.72,
                duration: 0.81,
                x: 2.51,
                y: -2.89 + i * 0.64,
                width: 2.74,
              }),
            ];
          }),
          ...include(
            resonant,
            effect(supportCloudSprite, {
              start: 4.71,
              duration: 1.72,
              x: 1.71,
              y: -2.11,
              width: 4.32,
            }),
          ),
        ];
      },
    },
    complete(outcomes.ward, 'Built a shield that catches flying metal'),
  ],
};
