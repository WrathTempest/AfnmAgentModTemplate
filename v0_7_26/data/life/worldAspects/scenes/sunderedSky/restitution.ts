import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { silkSeverSprite } from '../../../../vfx/sprites/silk-sever';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, envelope, mix, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const restitutionScene: WorldScene = {
  id: 'sunderedSky-restitution',
  inputs: traveller(
    [callings.healer, callings.outlaw, callings.courier],
    signs.curse,
    clue('sunderedSky-restitution', signs.curse, signs.curse),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Paying the magistrate’s ransom',
      duration: 7.42,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.curse(person);
        const bow = envelope(0.57, 1.43, 4.67, 5.89);
        const gate = envelope(0.44, 1.48, 4.83, 6.06);
        const release = smoothStep(3.83, 4.96);
        return [
          actor({
            pose: (t) => supportPose(t, 0.36, 6.51),
            x: (t) => 0.31 * bow(t),
            y: 0,
            lean: (t) => 0.43 * bow(t) - 0.21 * arc(release(t)),
            crouch: (t) => 0.58 * bow(t),
          }),
          { kind: 'shadow', x: 2.66, y: 0, width: 2.41, opacity: (t) => 0.36 * gate(t) },
          {
            kind: 'sprite',
            image: props.sealGate,
            x: 2.66,
            y: -2.06,
            width: (t) => 2.79 * gate(t),
            rotation: (t) => -t,
            depth: -0.08,
          },
          ...[equipment.ingot(person), props.ruby, props.chain].flatMap(
            (k, i): WorldSceneTrack[] => {
              const u = smoothStep(1.18 + i * 1.09, 2.49 + i * 1.09);
              return [
                {
                  kind: 'sprite',
                  image: k,
                  x: (t) => mix(0.82, 2.66, u(t)),
                  y: (t) => -1.02 - u(t) - 1.32 * arc(u(t)),
                  width: (t) => 1.55 * arc(u(t)),
                  rotation: (t) => u(t) * Math.PI,
                },
                effect(goldburstSprite, {
                  start: 2.07 + i * 1.09,
                  duration: 0.83,
                  x: 2.66,
                  y: -2,
                  width: 3.22,
                }),
              ];
            },
          ),
          effect(silkSeverSprite, { start: 4.17, duration: 1.31, x: 0.27, y: -1.36, width: 3.91 }),
          effect(supportCloudSprite, {
            start: 5.16,
            duration: 1.89,
            x: 0.07,
            y: -1.42,
            width: 4.39,
          }),
          ...include(
            resonant,
            effect(supportQiSprite, {
              start: 5.62,
              duration: 1.59,
              x: 0,
              y: -1.27,
              width: 4.11,
              opacity: 0.85,
              depth: -0.13,
            }),
          ),
        ];
      },
    },
    complete(outcomes.purify, 'Broke the magistrate’s curse with an offering'),
  ],
};
