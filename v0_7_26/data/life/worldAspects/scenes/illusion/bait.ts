import type { WorldScene } from '../../../../../types/worldScene';
import { jaderendStalker } from '../../../../monsters/pillarCreation/jaderendStalker';
import { gravityPinchSprite } from '../../../../vfx/sprites/gravity-pinch';
import { qiAttackSprite } from '../../../../vfx/sprites/qi-attack';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import * as callings from '../shared/callings';
import { arc, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const baitScene: WorldScene = {
  id: 'illusion-bait',
  inputs: traveller([callings.outlaw, callings.warden, callings.courier], signs.parcel),
  steps: [
    {
      kind: 'animation',
      activity: 'Unmasking a beast disguised as treasure',
      duration: 7.3,
      reach: 4.7,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.parcel(person);
        const pick = windowed(0.43, 3.13, 0.97);
        const spring = smoothStep(2.66, 3.84);
        const repel = smoothStep(4.19, 5.98);
        const strike = (t: number) => arc(repel(t));
        return [
          actor({
            pose: (t) =>
              spring(t) > 0.3 && spring(t) < 1
                ? 'hit'
                : strike(t) > 0.47
                  ? 'offensive'
                  : pick(t)
                    ? 'support'
                    : 'idle',
            x: (t) => 1.26 * pick(t) - 0.52 * arc(spring(t)) + 0.73 * strike(t),
            y: 0,
            lift: (t) => 0.56 * arc(spring(t)),
            lean: (t) => 0.27 * pick(t) - 0.26 * arc(spring(t)),
            crouch: (t) => 0.43 * pick(t),
          }),
          { kind: 'shadow', x: 2.33, y: 0, width: 2.76, opacity: (t) => 0.41 * (1 - spring(t)) },
          {
            kind: 'sprite',
            image: props.box,
            x: 2.33,
            y: -0.65,
            width: 2.36,
            rotation: (t) => 0.11 * Math.sin(t * 15) * pick(t),
            opacity: (t) => 1 - spring(t),
          },
          {
            kind: 'sprite',
            image: props.ruby,
            x: 2.42,
            y: (t) => -1.27 - 0.19 * Math.sin(5 * t),
            width: 1.19,
            opacity: (t) => 1 - spring(t),
          },
          {
            kind: 'figure',
            image: jaderendStalker.offensiveImage?.image ?? jaderendStalker.image,
            x: (t) => 2.38 - 0.65 * spring(t) + 2.66 * repel(t),
            y: 0,
            height: 2.82,
            opacity: windowed(2.51, 5.88),
            facing: 'backward',
            lift: (t) => 1.08 * arc(spring(t)) + 1.69 * strike(t),
          },
          effect(gravityPinchSprite, {
            start: 2.13,
            duration: 1.32,
            x: 2.31,
            y: -1.36,
            width: 4.67,
          }),
          effect(qiAttackSprite, { start: 4.17, duration: 1.34, x: 1.97, y: -1.94, width: 4.27 }),
          ...include(
            resonant,
            effect(supportCloudSprite, {
              start: 2.89,
              duration: 1.94,
              x: 0,
              y: -1.52,
              width: 4.45,
            }),
          ),
        ];
      },
    },
    complete(outcomes.hunt, 'Drove a mimic out of a treasure chest'),
  ],
};
