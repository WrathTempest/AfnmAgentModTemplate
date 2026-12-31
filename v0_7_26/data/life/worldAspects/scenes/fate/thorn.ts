import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { rootRampart } from '../../../../vfx/materials/root-rampart';
import { gravityPinchSprite } from '../../../../vfx/sprites/gravity-pinch';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const thornScene: WorldScene = {
  id: 'fate-thorn',
  inputs: traveller([callings.outlaw, callings.smith, callings.seeker], signs.ore),
  steps: [
    {
      kind: 'animation',
      activity: 'Digging a ruby out of a thorn bed',
      duration: 6.6,
      reach: 3.4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.ore(person);
        const pull = smoothStep(1.83, 3.42);
        const trap = smoothStep(3.37, 3.99);
        const hurt = windowed(3.61, 5.92);
        const x = (t: number) => 1.05 * arc(pull(t)) - 0.55 * hurt(t);
        return [
          actor({
            pose: (t) => (hurt(t) > 0.18 ? 'hit' : supportPose(t, 0.43, 5.96)),
            x,
            y: 0,
            lift: (t) => 0.46 * arc(trap(t)),
            lean: (t) => 0.26 * arc(pull(t)) - 0.35 * hurt(t),
            crouch: (t) => 0.51 * arc(pull(t)),
          }),
          { kind: 'shadow', x: 2.09, y: 0, width: 2.14, opacity: (t) => 0.4 * (1 - trap(t)) },
          {
            kind: 'sprite',
            image: equipment.ore(person),
            x: 2.09,
            y: -0.64,
            width: 1.87,
            rotation: (t) => 0.37 * arc(pull(t)),
            opacity: (t) => 1 - trap(t),
          },
          {
            kind: 'sprite',
            image: props.ruby,
            x: (t) => 2.09 - 1.33 * pull(t),
            y: (t) => -0.81 - 1.42 * pull(t) - arc(pull(t)),
            width: 1.07,
            rotation: pull,
            opacity: (t) => 1 - trap(t),
          },
          effect(rootRampart, { start: 2.63, duration: 2.23, x: 1.31, y: -1.93, width: 5.72 }),
          ...[-1, 1].map((d): WorldSceneTrack => {
            return {
              kind: 'sprite',
              image: props.fateCord,
              x,
              y: -1.31 - 0.27 * d,
              width: 2.38,
              rotation: 0.41 * d,
              opacity: windowed(3.5, 6.32),
              depth: 0.28,
            };
          }),
          {
            kind: 'sprite',
            image: props.mask,
            x,
            y: -2.1,
            width: 1.29,
            rotation: (t) => 0.2 * Math.sin(11 * t),
            opacity: hurt,
            depth: 0.31,
          },
          ...include(
            resonant,
            effect(gravityPinchSprite, { start: 3.49, duration: 1.4, x, y: -2.19, width: 4.65 }),
          ),
        ];
      },
    },
    complete(outcomes.curse, 'Took a ruby and a thorn curse', 'fate-unpick'),
  ],
};
