import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { hollowbackBeetle } from '../../../../monsters/lifeFlourishing/hollowbackBeetle';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, pulse, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const carapaceScene: WorldScene = {
  id: 'infested-carapace',
  inputs: traveller([callings.smith, callings.scribe, callings.warden], signs.broken),
  steps: [
    {
      kind: 'animation',
      activity: 'Cutting a seal from a shed carapace',
      duration: 7.7,
      reach: 4.5,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.broken(person);
        const swing = (t: number) => pulse(t, 1.25, 2.04, 2.61) + pulse(t, 2.76, 3.49, 4.1);
        const mark = windowed(4.06, 5.88);
        const pick = smoothStep(5.59, 7.09);
        return [
          actor({
            pose: (t) =>
              swing(t) > 0.49 ? 'offensive' : t < 0.45 || t > 7.27 ? 'idle' : 'support',
            x: (t) => 0.74 * swing(t) + 0.48 * mark(t),
            y: 0,
            lean: (t) => 0.31 * swing(t) + 0.19 * mark(t),
            crouch: (t) => 0.53 * mark(t),
          }),
          {
            kind: 'figure',
            image: hollowbackBeetle.hitImage?.image ?? hollowbackBeetle.image,
            x: 2.46,
            y: -0.05,
            height: 2.12,
            opacity: windowed(0.21, 4.19),
            facing: 'forward',
          },
          {
            kind: 'sprite',
            image: resonant ? equipment.hammer(person) : equipment.sword(person),
            x: (t) => 1.02 + 1.11 * swing(t),
            y: (t) => -2.33 + 1.24 * swing(t),
            width: 2.16,
            rotation: (t) => 0.29 + 1.43 * swing(t),
            opacity: windowed(0.59, 4.16),
            depth: 0.38,
          },
          ...[1.91, 3.39].flatMap((start): WorldSceneTrack[] => {
            return [
              effect(prismHitSprite, {
                start: start,
                duration: 1.14,
                x: 2.19,
                y: -1.41,
                width: 3.53,
              }),
            ];
          }),
          { kind: 'shadow', x: 2.45, y: 0, width: 1.53, opacity: (t) => 0.49 * mark(t) },
          {
            kind: 'sprite',
            image: props.angularSeal,
            x: (t) => 2.45 - 1.77 * pick(t),
            y: (t) => -0.83 - 0.78 * pick(t) - 1.15 * arc(pick(t)),
            width: 1.49,
            rotation: (t) => 0.37 * pick(t),
            opacity: windowed(3.64, 7.41),
          },
          {
            kind: 'sprite',
            image: props.brush,
            x: (t) => 1.97 + 0.41 * Math.cos(t * 8.15),
            y: -1.39,
            width: 1.47,
            rotation: 0.54,
            opacity: mark,
            depth: 0.27,
          },
          effect(inscriptionSprite, {
            start: 4.61,
            duration: 1.69,
            x: 2.41,
            y: -1.28,
            width: 3.79,
          }),
        ];
      },
    },
    complete(outcomes.seal, 'Carved a shield seal from a beetle shell', 'infested-wall'),
  ],
};
