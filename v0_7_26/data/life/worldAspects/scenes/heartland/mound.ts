import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import { windSprite } from '../../../../vfx/sprites/wind';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, fadeOut, mix, peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const moundScene: WorldScene = {
  id: 'heartland-mound',
  inputs: traveller([callings.seeker, callings.warden, callings.healer], signs.beast, signs.noPet),
  steps: [
    {
      kind: 'animation',
      activity: 'Uncovering a buried spirit beast nest',
      duration: 7.7,
      reach: 4.6,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.beast(person);
        const crack = smoothStep(1.74, 3.24);
        const dash = windowed(2.57, 7.19, 1.16);
        const jump = peak(2.94, 3.65, 4.42);
        const catchIt = smoothStep(3.49, 4.03);
        const x = (t: number) => dash(t) * 2.72;
        return [
          actor({
            pose: (t) => (jump(t) > 0.41 ? 'offensive' : dash(t) ? 'support' : 'idle'),
            x,
            y: 0,
            lift: (t) => jump(t) * 0.87,
            lean: (t) => 0.19 * jump(t),
            crouch: (t) => 0.54 * arc(catchIt(t)),
          }),
          { kind: 'shadow', x: 2.21, y: 0, width: 2.83, opacity: (t) => 0.41 * (1 - crack(t)) },
          {
            kind: 'sprite',
            image: props.basket,
            x: 2.21,
            y: -0.57,
            width: 2.16,
            rotation: (t) => crack(t) * 2.31,
            opacity: (t) => 1 - crack(t),
          },
          ...[-1, 1].map((d): WorldSceneTrack => {
            return {
              kind: 'sprite',
              image: equipment.ore(person),
              x: (t) => 2.21 + d * (0.63 + 1.28 * crack(t)),
              y: (t) => -0.59 - arc(crack(t)),
              width: 1.42,
              rotation: (t) => d * crack(t) * 3.24,
              opacity: fadeOut(3.51, 4.65),
            };
          }),
          {
            kind: 'sprite',
            image: props.egg,
            x: (t) => mix(2.18 + 1.31 * crack(t), x(t) + 0.71, catchIt(t)),
            y: (t) => -1.19 - 1.41 * crack(t) - 1.61 * arc(crack(t)) + 1.08 * catchIt(t),
            width: 1.37,
            rotation: (t) => 4.7 * crack(t) + 1.52 * catchIt(t),
            opacity: windowed(0.39, 7.42),
            depth: 0.22,
          },
          effect(windSprite, { start: 1.72, duration: 1.68, x: 2.16, y: -1.35, width: 4.52 }),
          ...include(
            resonant,
            effect(supportQiSprite, {
              start: 4.11,
              duration: 2.11,
              x: (t) => x(t) + 0.71,
              y: -1.38,
              width: 3.95,
            }),
          ),
        ];
      },
    },
    complete(outcomes.egg, 'Rescued an egg from a collapsing nest'),
  ],
};
