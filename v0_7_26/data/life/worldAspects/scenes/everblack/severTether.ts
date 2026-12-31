import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { gravityPinchSprite } from '../../../../vfx/sprites/gravity-pinch';
import { silkSeverSprite } from '../../../../vfx/sprites/silk-sever';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import * as callings from '../shared/callings';
import { ease, hold, peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, echo, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const severTetherScene: WorldScene = {
  id: 'everblack-sever-tether',
  inputs: traveller(
    [callings.sword, callings.healer, callings.seeker],
    signs.curse,
    clue('everblack-sever-tether', signs.curse, signs.curse),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Cutting the thread to a stolen shadow',
      duration: 7.36,
      reach: 4.66,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.curse(person);
        const strain = windowed(0.5, 4.5, 1.27);
        const cut = peak(3.13, 3.93, 4.81);
        const snap = smoothStep(3.86, 4.52);
        const away = smoothStep(4.33, 6.49);
        return [
          actor({
            pose: (t) =>
              cut(t) > 0.45
                ? 'offensive'
                : strain(t) > 0.66 && t < 2.89
                  ? 'hit'
                  : supportPose(t, 0.26, 6.77),
            x: (t) => -0.52 * strain(t) + 0.83 * cut(t),
            y: 0,
            lean: (t) => -0.21 * strain(t) + 0.38 * cut(t),
            crouch: (t) => 0.37 * cut(t),
          }),
          echo({
            pose: (t) => (snap(t) > 0.33 ? 'hit' : 'support'),
            x: (t) => 1.97 + 0.79 * strain(t) + 2.24 * away(t),
            y: -0.16,
            opacity: (t) => 0.71 * hold(t, 0.29, 6.39, 0.95),
            facing: 'forward',
            lift: (t) => 1.62 * away(t),
          }),
          ...[-1, 1].map((d): WorldSceneTrack => {
            return {
              kind: 'sprite',
              image: props.fateCord,
              x: (t) => 1.21 + d * (0.56 + 0.67 * snap(t)),
              y: (t) => -1.44 + 0.71 * snap(t),
              width: (t) => 1.51 * (1 - snap(t)),
              rotation: (t) => d * snap(t),
              opacity: windowed(0.31, 4.47),
            };
          }),
          {
            kind: 'sprite',
            image: props.ruby,
            x: (t) => 0.62 + 0.67 * cut(t),
            y: (t) => -1.44 + 1.91 * cut(t) - 1.3 * ease(t, 2.71, 3.31),
            width: 1.15,
            rotation: (t) => 2.89 * cut(t),
            opacity: windowed(2.37, 5.61),
            depth: 0.26,
          },
          effect(silkSeverSprite, { start: 3.45, duration: 1.39, x: 1.19, y: -1.38, width: 4.03 }),
          effect(gravityPinchSprite, {
            start: 4.63,
            duration: 1.61,
            x: 3.59,
            y: -1.91,
            width: 3.79,
          }),
          ...include(
            resonant,
            effect(supportQiSprite, { start: 5.21, duration: 1.97, x: 0, y: -1.65, width: 4.37 }),
          ),
        ];
      },
    },
    complete(outcomes.purify, 'Severed a shadow with a ruby shard'),
  ],
};
