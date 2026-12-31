import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import * as callings from '../shared/callings';
import { arc, peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, echo, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const lostChimeScene: WorldScene = {
  id: 'everblack-lost-chime',
  inputs: traveller([callings.seeker, callings.healer, callings.courier], signs.grief),
  steps: [
    {
      kind: 'animation',
      activity: 'Calling a lost friend across the ruby current',
      duration: 7.63,
      reach: 4.5,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.grief(person);
        const blow = windowed(0.51, 4.26, 0.77);
        const answer = windowed(2.08, 6.41, 1.37);
        const gift = smoothStep(3.81, 5.86);
        const bow = peak(5.34, 6.21, 7.19);
        return [
          actor({
            pose: (t) => supportPose(t, 0.37, 7.21),
            x: (t) => 0.21 * blow(t),
            y: 0,
            lean: (t) => -0.11 * blow(t) + 0.39 * bow(t),
            crouch: (t) => 0.43 * bow(t),
          }),
          {
            kind: 'sprite',
            image: props.flute,
            x: (t) => 0.67 + 0.32 * blow(t),
            y: (t) => -1.39 - 0.61 * blow(t),
            width: 1.88,
            rotation: 0.96,
            opacity: blow,
          },
          ...[0, 1, 2].map((i): WorldSceneTrack => {
            const u = smoothStep(0.98 + i * 0.47, 2.92 + i * 0.47);
            return {
              kind: 'sprite',
              image: props.amber,
              x: (t) => 1.53 + 1.78 * u(t),
              y: (t) => -1.84 - 0.51 * i - 0.83 * arc(u(t)),
              width: (t) => 0.47 * arc(u(t)),
              rotation: (t) => 3 * u(t),
            };
          }),
          {
            kind: 'sprite',
            image: props.tornSeam,
            x: 2.1,
            y: -1.34,
            width: 0.59,
            rotation: 0.24,
            opacity: windowed(0.28, 7.21),
            depth: -0.33,
          },
          echo({
            pose: (t) => (gift(t) > 0.53 ? 'idle' : 'support'),
            x: 3.5,
            y: -0.13,
            opacity: (t) => answer(t) * (resonant ? 0.91 : 0.62),
            facing: 'backward',
            lift: (t) => 0.34 * answer(t),
          }),
          {
            kind: 'sprite',
            image: props.jade,
            x: (t) => 3.03 - 2.23 * gift(t),
            y: (t) => -1.47 - 1.79 * arc(gift(t)),
            width: 1.01,
            rotation: (t) => gift(t) * 3.1,
            opacity: windowed(3.38, 7.41),
          },
          effect(petalsSprite, { start: 4.93, duration: 1.71, x: 3.42, y: -1.61, width: 4.43 }),
        ];
      },
    },
    complete(outcomes.jade, 'Received a jade token from a distant bank', 'everblack-votive-flame'),
  ],
};
