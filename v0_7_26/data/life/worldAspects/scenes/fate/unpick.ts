import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { silkSeverSprite } from '../../../../vfx/sprites/silk-sever';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const unpickScene: WorldScene = {
  id: 'fate-unpick',
  inputs: traveller(
    [callings.healer, callings.sword, callings.scribe],
    signs.curse,
    clue('fate-unpick', signs.curse, signs.curse),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Cutting a curse out of the life thread',
      duration: 7.3,

      tracks({ participants: { traveller: person } }) {
        const resonant = signs.curse(person);
        const draw = smoothStep(0.94, 2.94);
        const cut = peak(2.98, 3.65, 4.37);
        const split = smoothStep(3.59, 5.14);
        const x = (t: number) => 0.11 + 1.72 * draw(t);
        return [
          actor({
            pose: (t) => (cut(t) > 0.47 ? 'offensive' : supportPose(t, 0.21, 6.75)),
            x: (t) => 0.72 * cut(t),
            y: 0,
            lean: (t) => -0.16 * arc(draw(t)) + 0.24 * cut(t),
            crouch: (t) => 0.38 * cut(t),
          }),
          {
            kind: 'sprite',
            image: props.mask,
            x,
            y: -2.16,
            width: 1.36,
            rotation: (t) => split(t) * 5,
            opacity: windowed(0.23, 4.51),
          },
          ...[-1, 1].map((d): WorldSceneTrack => {
            return {
              kind: 'sprite',
              image: props.fateCord,
              x,
              y: (t) => -1.67 + d * (0.35 + 1.71 * split(t)),
              width: 2.71,
              rotation: (t) => d * (0.38 + split(t) * 5),
              opacity: windowed(0.17, 5.49),
            };
          }),
          {
            kind: 'sprite',
            image: equipment.sword(person),
            x: (t) => 0.46 + 1.35 * cut(t),
            y: (t) => -2.41 + 0.93 * cut(t),
            width: 2.38,
            rotation: (t) => -3.19 + 1.62 * cut(t),
            opacity: windowed(2.13, 4.71),
            depth: 0.3,
          },
          effect(silkSeverSprite, { start: 3.13, duration: 1.81, x: 1.59, y: -1.92, width: 5.64 }),
          effect(supportQiSprite, { start: 4.15, duration: 2.39, x: 0, y: -1.63, width: 4.96 }),
          ...include(resonant, {
            kind: 'sprite',
            image: props.blossom,
            x: (t) => 1.79 - split(t),
            y: (t) => -2.14 + 0.65 * split(t),
            width: 1.42,
            rotation: (t) => split(t) * 3,
            opacity: windowed(3.81, 6.69),
          }),
        ];
      },
    },
    complete(outcomes.purify, 'Cut the curse out of a silk binding'),
  ],
};
