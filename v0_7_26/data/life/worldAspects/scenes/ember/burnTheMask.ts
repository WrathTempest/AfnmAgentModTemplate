import type { WorldScene } from '../../../../../types/worldScene';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { gravityPinchSprite } from '../../../../vfx/sprites/gravity-pinch';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import * as callings from '../shared/callings';
import { arc, ease, fadeOut, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const burnTheMaskScene: WorldScene = {
  id: 'ember-burn-the-mask',
  inputs: traveller(
    [callings.outlaw, callings.healer, callings.seeker],
    signs.curse,
    clue('ember-burn-the-mask', signs.curse, signs.curse),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Burning a curse out of a mask',
      duration: 6.98,
      reach: 3.8,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.curse(person);
        const pull = smoothStep(0.41, 1.72);
        const toss = smoothStep(1.93, 3.38);
        const breaks = smoothStep(3.82, 4.37);
        const stamp = peak(3.22, 3.85, 4.61);
        return [
          actor({
            pose: (t) =>
              stamp(t) > 0.38
                ? 'offensive'
                : t > 0.28 && t < 1.43
                  ? 'hit'
                  : supportPose(t, 1.31, 6.14),
            x: (t) => 0.57 * stamp(t) - 0.49 * arc(pull(t)),
            y: 0,
            lean: (t) => 0.25 * stamp(t) - 0.21 * arc(toss(t)),
            crouch: (t) => stamp(t) * 0.31,
          }),
          {
            kind: 'sprite',
            image: props.firePool,
            x: 2.27,
            y: -0.86,
            width: 1.97,
            rotation: (t) => t * 1.89,
            opacity: fadeOut(4.57, 6.12),
            depth: -0.17,
          },
          {
            kind: 'sprite',
            image: props.mask,
            x: (t) => 0.19 + 0.62 * pull(t) + 1.47 * toss(t),
            y: (t) => -2.27 + 0.73 * pull(t) + 0.63 * toss(t) - 2.16 * arc(toss(t)),
            width: 1.54,
            rotation: (t) => 6.28 * toss(t),
            opacity: (t) => 1 - breaks(t),
          },
          effect(gravityPinchSprite, { start: 0.33, duration: 1.54, x: 0, y: -1.83, width: 3.72 }),
          effect(cinderHitSprite, { start: 3.03, duration: 2.13, x: 2.28, y: -1.47, width: 4.49 }),
          effect(prismHitSprite, { start: 3.77, duration: 1.37, x: 2.28, y: -1.1, width: 3.99 }),
          {
            kind: 'sprite',
            image: props.smoke,
            x: (t) => 2.27 + 0.32 * Math.sin(t * 2),
            y: (t) => -1.61 - 1.82 * ease(t, 4.19, 6.32),
            width: 3.49,
            rotation: 0.32,
            opacity: peak(4.09, 4.92, 6.37),
          },
          ...include(
            resonant,
            effect(supportQiSprite, {
              start: 4.7,
              duration: 2.13,
              x: 0,
              y: -1.73,
              width: 4.72,
              depth: -0.19,
            }),
          ),
        ];
      },
    },
    complete(outcomes.purify, 'Reduced a cursed mask to ash'),
  ],
};
