import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { jaderendStalker } from '../../../../monsters/pillarCreation/jaderendStalker';
import { clawRakeSprite } from '../../../../vfx/sprites/claw-rake';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import * as callings from '../shared/callings';
import { arc, pulse, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const wallScene: WorldScene = {
  id: 'infested-wall',
  inputs: traveller(
    [callings.warden, callings.courier, callings.sword],
    signs.ward,
    clue('infested-wall', signs.ward, (p) => p.item === 'seal'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Turning a pack aside with a shield seal',
      duration: 8.6,
      reach: 5.4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.ward(person);
        const plant = windowed(0.54, 7.09);
        const resist = (t: number) => pulse(t, 2.53, 3.34, 4.07) + pulse(t, 4.39, 5.13, 6.14);
        return [
          actor({
            pose: (t) =>
              t < 0.32 || t > 7.52 ? 'idle' : resist(t) > 0.49 ? 'offensive' : 'support',
            x: (t) => 0.62 * plant(t) - 0.48 * resist(t),
            y: 0,
            lean: (t) => 0.29 * plant(t) - 0.17 * resist(t),
            crouch: (t) => 0.51 * resist(t),
          }),
          ...[0, 1].flatMap((i): WorldSceneTrack[] => {
            const delay = i * 1.84;
            const rush = smoothStep(1.13 + delay, 3.38 + delay);
            const run = smoothStep(3.37 + delay, 5.29 + delay);
            const x = (t: number) => 5.13 - 2.31 * rush(t) + 2.48 * run(t);
            return [
              {
                kind: 'figure',
                image: (t) =>
                  run(t) > 0.31
                    ? jaderendStalker.image
                    : rush(t) > 0.99
                      ? (jaderendStalker.hitImage?.image ?? jaderendStalker.image)
                      : (jaderendStalker.offensiveImage?.image ?? jaderendStalker.image),
                x,
                y: 0.32 - i * 0.63,
                height: 2.59,
                opacity: windowed(0.35 + delay, 5.34 + delay),
                facing: (t) => ((run(t) > 0.25 ? 1 : -1) > 0 ? 'forward' : 'backward'),
                lift: (t) => 0.71 * arc(rush(t)) + 1.13 * arc(run(t)),
              },
              {
                kind: 'effect',
                sheet: clawRakeSprite,
                phase: (t) => (t - 3.16 - delay) / 1.13,
                x: 2.37,
                y: -1.42,
                width: 3.96,
                facing: 'backward',
              },
              {
                kind: 'effect',
                sheet: resonant ? formationSupportSprite : supportCloudSprite,
                phase: (t) => (t - 2.55 - delay) / 2.11,
                x: 1.77,
                y: -1.79,
                width: 5.24,
              },
            ];
          }),
          {
            kind: 'sprite',
            image: props.angularSeal,
            x: (t) => 1.71 - 0.32 * resist(t),
            y: -1.51,
            width: (t) => 1.64 + 0.43 * resist(t),
            rotation: (t) => 0.13 * resist(t),
            opacity: plant,
            depth: 0.38,
          },
          effect(inscriptionSprite, {
            start: 6.41,
            duration: 1.52,
            x: 0.81,
            y: -1.55,
            width: 3.44,
          }),
        ];
      },
    },
    complete(outcomes.ward, 'Held a pass against a pack of Jaderend stalkers'),
  ],
};
