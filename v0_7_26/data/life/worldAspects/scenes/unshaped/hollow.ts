import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { qiAttackSprite } from '../../../../vfx/sprites/qi-attack';
import { windSprite } from '../../../../vfx/sprites/wind';
import * as callings from '../shared/callings';
import { arc, pulse, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const hollowScene: WorldScene = {
  id: 'unshaped-hollow',
  inputs: traveller([callings.smith, callings.seeker, callings.warden], signs.mastery),
  steps: [
    {
      kind: 'animation',
      activity: 'Listening for a hollow meridian',
      duration: 7.7,
      reach: 4.1,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.mastery(person);
        const tap = (t: number) => pulse(t, 0.49, 1.28, 1.9) + pulse(t, 2.03, 2.59, 3.42);
        const stoop = windowed(0.41, 4.33);
        const pull = smoothStep(4.41, 6.78);
        const opening = windowed(3, 6.04);
        return [
          actor({
            pose: (t) => (t < 0.34 || t > 7.1 ? 'idle' : 'support'),
            x: (t) => 0.38 * stoop(t) + 0.37 * tap(t),
            y: 0,
            lean: (t) => 0.18 * stoop(t) + 0.11 * tap(t),
            crouch: (t) => 0.75 * stoop(t),
          }),
          {
            kind: 'sprite',
            image: props.fork,
            x: (t) => 1.41 + 0.5 * tap(t),
            y: (t) => -1.67 + 0.56 * tap(t),
            width: 1.55,
            rotation: (t) => 1.35 - 0.76 * tap(t),
            opacity: windowed(0.2, 4.22),
          },
          ...[1.23, 2.54].flatMap((start): WorldSceneTrack[] => {
            const u = smoothStep(start, start + 1.3);
            return [
              {
                kind: 'effect',
                sheet: windSprite,
                phase: u,
                x: (t) => 1.76 + 1.35 * u(t),
                y: -0.22,
                width: (t) => 1.06 + 3.71 * u(t),
              },
            ];
          }),
          {
            kind: 'sprite',
            image: props.openPool,
            x: 3.09,
            y: -0.21,
            width: (t) => 1.91 * opening(t),
            rotation: (t) => t,
            opacity: 0.92,
            depth: -0.19,
          },
          { kind: 'shadow', x: 3.09, y: 0, width: 1.53, opacity: (t) => 0.41 * opening(t) },
          effect(qiAttackSprite, {
            start: 3.73,
            duration: 2.16,
            x: 3.09,
            y: -1.41,
            width: resonant ? 5.21 : 3.42,
          }),
          {
            kind: 'sprite',
            image: props.pearl,
            x: (t) => 3.09 - 2.39 * pull(t),
            y: (t) => -0.38 - 1.18 * pull(t) - 2.4 * arc(pull(t)),
            width: 1.19,
            opacity: windowed(4.14, 7.42),
          },
        ];
      },
    },
    complete(outcomes.pearl, 'Drew a clear pearl from an empty meridian', 'unshaped-breath'),
  ],
};
