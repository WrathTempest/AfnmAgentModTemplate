import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, fadeOut, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const lodeScene: WorldScene = {
  id: 'tempering-lode',
  inputs: traveller([callings.smith, callings.seeker, callings.courier], signs.ore),
  steps: [
    {
      kind: 'animation',
      activity: 'Following a needle to a magnetic lode',
      duration: 7.23,
      reach: 4.76,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.ore(person);
        const spin = smoothStep(0.59, 2.54);
        const latch = smoothStep(2.51, 3.23);
        const crack = smoothStep(3.26, 4.23);
        const pull = smoothStep(4.38, 6.31);
        return [
          actor({
            pose: (t) => (t > 3.08 && t < 3.91 ? 'offensive' : supportPose(t, 0.27, 6.8)),
            x: (t) => 0.41 * arc(latch(t)) - 0.54 * arc(pull(t)),
            y: 0,
            lean: (t) => 0.16 * arc(latch(t)) - 0.22 * arc(pull(t)),
            crouch: (t) => 0.35 * arc(spin(t)),
          }),
          { kind: 'shadow', x: 3.37, y: 0, width: 2.56, opacity: (t) => 0.44 * (1 - crack(t)) },
          {
            kind: 'sprite',
            image: props.stone,
            x: 3.37,
            y: -1.09,
            width: 2.1,
            rotation: (t) => 0.09 * Math.sin(33 * t) * latch(t),
            opacity: (t) => 1 - crack(t),
          },
          {
            kind: 'sprite',
            image: props.needle,
            x: (t) => 0.76 + 2.33 * latch(t),
            y: (t) => -1.59 + 0.47 * latch(t) - 0.79 * arc(latch(t)),
            width: 1.66,
            rotation: (t) => spin(t) * Math.PI * 6 + 0.86,
            opacity: (t) => 1 - crack(t),
          },
          ...[0, 1, 2].map((i): WorldSceneTrack => {
            const u = smoothStep(i * 0.46 + 1.21, i * 0.46 + 2.21);
            return {
              kind: 'sprite',
              image: equipment.ore(person),
              x: (t) => 1.5 + i * 0.37 + u(t),
              y: (t) => -0.26 - 0.79 * u(t) - 0.45 * arc(u(t)),
              width: 0.53,
              rotation: (t) => 4.23 * u(t),
              opacity: (t) => 1 - latch(t),
            };
          }),
          effect(prismHitSprite, { start: 3.05, duration: 1.39, x: 3.33, y: -1.31, width: 4.56 }),
          {
            kind: 'sprite',
            image: props.ruby,
            x: (t) => 3.37 - 2.54 * pull(t),
            y: (t) => -1.09 - 1.49 * crack(t) + 1.14 * pull(t) - 1.19 * arc(pull(t)),
            width: (t) => 1.38 * crack(t),
            rotation: (t) => t,
            opacity: fadeOut(6.49, 7.16),
          },
          ...include(
            resonant,
            effect(goldburstSprite, { start: 5.53, duration: 1.4, x: 0.82, y: -1.48, width: 3.41 }),
          ),
        ];
      },
    },
    complete(outcomes.ruby, 'Freed a ruby from magnetite', 'tempering-weld'),
  ],
};
