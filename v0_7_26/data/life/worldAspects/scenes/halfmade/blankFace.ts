import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { monsoonGeyser } from '../../../../vfx/materials/monsoon-geyser';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import * as callings from '../shared/callings';
import { arc, envelope, mix, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, echo, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const blankFaceScene: WorldScene = {
  id: 'halfmade-blank-face',
  inputs: traveller(
    [callings.scribe, callings.healer, callings.outlaw],
    signs.curse,
    clue('halfmade-blank-face', signs.curse, signs.curse),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Washing a curse out of a portrait',
      duration: 6.9,
      reach: 3.8,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.curse(person);
        const tilt = envelope(0.72, 1.73, 2.29, 3.44);
        const wash = smoothStep(1.49, 3.56);
        const sip = smoothStep(3.69, 5.66);
        const x = (t: number) => 0.39 * tilt(t) - 0.36 * arc(sip(t));
        return [
          actor({
            pose: (t) => supportPose(t, 0.33, 6.31),
            x,
            y: 0,
            lift: (t) => 0.6 * arc(sip(t)),
            lean: (t) => 0.24 * tilt(t) - 0.17 * arc(sip(t)),
          }),
          { kind: 'shadow', x: 2.44, y: 0, width: 2.76, opacity: (t) => 0.39 * (1 - sip(t)) },
          {
            kind: 'sprite',
            image: props.paper,
            x: 2.44,
            y: -1.51,
            width: (t) => 3.27 * (1 - sip(t)),
            rotation: 1.54,
            depth: -0.24,
          },
          echo({
            pose: 'hit',
            x: 2.44,
            y: -0.1,
            opacity: (t) => (1 - wash(t)) * (resonant ? 0.95 : 0.69),
            facing: 'backward',
          }),
          {
            kind: 'sprite',
            image: props.jar,
            x: (t) => 0.89 + 0.29 * tilt(t),
            y: (t) => -1.33 - 1.22 * tilt(t),
            width: 1.07,
            rotation: (t) => 1.99 * tilt(t),
            opacity: (t) => 1 - wash(t),
          },
          ...[0, 1, 2, 3, 4].map((i): WorldSceneTrack => {
            const u = smoothStep(1.24 + i * 0.24, 2.15 + i * 0.24);
            return {
              kind: 'sprite',
              image: props.dew,
              x: (t) => 1.59 + 1.05 * u(t),
              y: (t) => -2.74 + 1.67 * u(t) * u(t),
              width: (t) => 0.72 * arc(u(t)),
              rotation: u,
            };
          }),
          effect(monsoonGeyser, { start: 1.72, duration: 1.9, x: 2.42, y: -1.74, width: 3.13 }),
          {
            kind: 'sprite',
            image: props.pearl,
            x: (t) => mix(2.44, x(t), sip(t)),
            y: (t) => -1.39 - 1.41 * arc(sip(t)),
            width: (t) => 1.14 * (wash(t) - sip(t)),
          },
          effect(supportQiSprite, { start: 4.43, duration: 2.11, x: 0, y: -1.53, width: 4.92 }),
        ];
      },
    },
    complete(outcomes.purify, 'Reclaimed the breath trapped in ink'),
  ],
};
