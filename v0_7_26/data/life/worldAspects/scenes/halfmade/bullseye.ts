import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import * as callings from '../shared/callings';
import { arc, envelope, mix, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const bullseyeScene: WorldScene = {
  id: 'halfmade-bullseye',
  inputs: traveller(
    [callings.warden, callings.sword, callings.outlaw],
    signs.blade,
    clue('halfmade-bullseye', signs.blade, (person) => person.item === 'arrow'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Shooting the ink off a moving target',
      duration: 6.75,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.blade(person);
        const draw = envelope(0.4, 1.76, 3.18, 3.7);
        const release = peak(3.05, 3.46, 4.51);
        const shot = smoothStep(3.34, 3.84);
        const hit = smoothStep(3.82, 4.28);
        const y = (t: number) =>
          -2.69 + 1.37 * Math.sin((t - 3.84) * (resonant ? 4 : 2.7)) * (1 - hit(t));
        return [
          actor({
            pose: (t) => (release(t) > 0.31 ? 'offensive' : supportPose(t, 0.31, 3.86)),
            x: (t) => -0.57 * draw(t) + 0.61 * release(t),
            y: 0,
            lean: (t) => 0.17 * release(t) - 0.13 * draw(t),
          }),
          {
            kind: 'sprite',
            image: props.paper,
            x: 2.94,
            y,
            width: 2.04,
            rotation: (t) => 0.2 * Math.sin(t * 3),
            opacity: (t) => 1 - hit(t),
          },
          {
            kind: 'sprite',
            image: props.disc,
            x: 2.94,
            y,
            width: (t) => 1.36 - hit(t) * 0.39,
            rotation: (t) => 4 * Math.min(t, 3.84),
          },
          {
            kind: 'sprite',
            image: props.arrow,
            x: (t) => mix(0.71 - 0.37 * draw(t), 2.74, shot(t)),
            y: (t) => mix(-1.53, y(t), shot(t)),
            width: 1.84,
            rotation: -2.79,
          },
          effect(goldburstSprite, { start: 3.74, duration: 1.19, x: 2.89, y: -2.74, width: 4.45 }),
          ...[0, 1, 2, 3].map((i): WorldSceneTrack => {
            const u = smoothStep(3.83, 5.62 + 0.22 * i);
            return {
              kind: 'sprite',
              image: props.paper,
              x: (t) => 2.94 + (i - 1.5) * 0.66 * u(t),
              y: (t) => -2.69 + 2.18 * u(t) - arc(u(t)),
              width: 0.91,
              rotation: (t) => i + t * 3,
              opacity: (t) => hit(t) * (1 - u(t)),
            };
          }),
        ];
      },
    },
    complete(outcomes.trial, 'Pinned the last brushstroke to the target'),
  ],
};
