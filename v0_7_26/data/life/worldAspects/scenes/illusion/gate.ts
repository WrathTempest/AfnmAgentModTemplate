import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { mirrorSprite } from '../../../../vfx/sprites/mirror';
import * as callings from '../shared/callings';
import { arc, mix, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const gateScene: WorldScene = {
  id: 'illusion-gate',
  inputs: traveller([callings.seeker, callings.scribe, callings.outlaw], signs.manual),
  steps: [
    {
      kind: 'animation',
      activity: 'Choosing a door in a wall of glass',
      duration: 7.7,
      reach: 4.7,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.manual(person);
        const test = windowed(0.57, 3.34);
        const run = windowed(2.88, 7.14, 1.32);
        const take = smoothStep(4.08, 5.33);
        return [
          actor({
            pose: (t) => (t > 2.15 && t < 2.94 ? 'offensive' : supportPose(t, 0.24, 7.35)),
            x: (t) => 2.67 * run(t),
            y: 0,
            lift: (t) => 0.26 * arc(run(t)),
            lean: (t) => 0.21 * test(t),
            facing: (t) => (t > 5.8 && t < 7.12 ? 'backward' : 'forward'),
          }),
          ...[0, 1, 2].flatMap((i): WorldSceneTrack[] => {
            const x = 1.34 + i * 1.34;
            return [
              {
                kind: 'sprite',
                image: props.facet,
                x,
                y: -1.62,
                width: 1.63,
                opacity: windowed(0.22, 3.42 + i * 0.74),
                depth: -0.21,
              },
              effect(mirrorSprite, {
                start: 2.37 + i * 0.73,
                duration: 1.25,
                x,
                y: -1.54,
                width: 2.89,
              }),
            ];
          }),
          {
            kind: 'sprite',
            image: props.lens,
            x: 0.76,
            y: -1.41,
            width: 1.41,
            rotation: (t) => 0.12 * Math.sin(t * 2),
            opacity: test,
          },
          {
            kind: 'sprite',
            image: props.manual,
            x: (t) => mix(4.01, 2.67 * run(t) + 0.73, take(t)),
            y: (t) => -1.47 - arc(take(t)),
            width: 1.43,
            rotation: (t) => take(t) * 0.31,
            opacity: windowed(3.81, 7.4),
          },
          ...include(
            resonant,
            effect(inscriptionSprite, {
              start: 3.2,
              duration: 1.64,
              x: 4.01,
              y: -3.12,
              width: 3.72,
            }),
          ),
        ];
      },
    },
    complete(outcomes.manual, 'Found an inscription behind a false door', 'illusion-script'),
  ],
};
