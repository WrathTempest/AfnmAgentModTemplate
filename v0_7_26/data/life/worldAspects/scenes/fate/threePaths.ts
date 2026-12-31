import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { silkWardSprite } from '../../../../vfx/sprites/silk-ward';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, echo, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const threePathsScene: WorldScene = {
  id: 'fate-three-paths',
  inputs: traveller([callings.seeker, callings.scribe, callings.sword], signs.mastery),
  steps: [
    {
      kind: 'animation',
      activity: 'Watching three possible futures',
      duration: 8.1,
      reach: 3.5,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.mastery(person);
        const show = windowed(0.86, 6.54, 1.26);
        const choose = smoothStep(4.25, 6.47);
        return [
          actor({
            pose: (t) => supportPose(t, 0.39, 7.53),
            x: 0,
            y: 0,
            lift: (t) => 1.16 * arc(choose(t)),
            crouch: (t) => 0.52 * show(t),
          }),
          ...[-1, 1].flatMap((d): WorldSceneTrack[] => {
            const x = (t: number) => d * 2.76 * show(t);
            return [
              echo({
                pose: d < 0 ? 'hit' : 'offensive',
                x,
                y: -0.29,
                opacity: (t) => 0.54 * show(t),
                facing: d < 0 ? 'forward' : 'backward',
                lift: (t) => (d > 0 ? 0.68 * show(t) : 0),
              }),
              {
                kind: 'sprite',
                image: d < 0 ? props.mask : equipment.sword(person),
                x,
                y: -2.1 - (d > 0 ? 0.95 : 0),
                width: 1.42,
                rotation: (t) => choose(t) * d * 4,
                opacity: windowed(1.5, 5.86),
                depth: 0.1,
              },
            ];
          }),
          {
            kind: 'sprite',
            image: props.disc,
            x: 0,
            y: -1.28,
            width: 1.37,
            rotation: (t) => choose(t) * 8,
            opacity: windowed(0.45, 6.83),
          },
          effect(silkWardSprite, { start: 4.74, duration: 2.57, x: 0, y: -2.14, width: 5.44 }),
          ...include(
            resonant,
            effect(goldburstSprite, { start: 6.33, duration: 1.22, x: 0, y: -2.45, width: 4.02 }),
          ),
        ];
      },
    },
    complete(outcomes.insight, 'Chose a path through three futures'),
  ],
};
