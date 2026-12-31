import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { gravityPinchSprite } from '../../../../vfx/sprites/gravity-pinch';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import * as callings from '../shared/callings';
import { arc, beats, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const ironFeverScene: WorldScene = {
  id: 'tempering-iron-fever',
  inputs: traveller([callings.healer, callings.outlaw, callings.sword], signs.curse),
  steps: [
    {
      kind: 'animation',
      activity: 'Drawing iron fever into a needle case',
      duration: 6.7,
      reach: 3.6,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.curse(person);
        const bend = windowed(0.4, 5.17, 0.82);
        const pain = beats([0.8, 1.57, 2.18], [2.34, 3.05, 3.82]);
        return [
          actor({
            pose: (t) => (pain(t) > 0.44 ? 'hit' : supportPose(t, 0.33, 6.39)),
            x: (t) => -0.31 * pain(t),
            y: 0,
            lean: (t) => 0.27 * bend(t) - 0.21 * pain(t),
            crouch: (t) => 0.56 * bend(t),
          }),
          {
            kind: 'sprite',
            image: props.box,
            x: 2.17,
            y: -0.71,
            width: 2.19,
          },
          { kind: 'shadow', x: 2.17, y: 0, width: 2.37 },
          ...[0, 1, 2].flatMap((i): WorldSceneTrack[] => {
            const at = 1.37 + i * 0.84;
            const u = smoothStep(at, at + 1.38);
            return [
              {
                kind: 'sprite',
                image: props.needle,
                x: (t) => 0.47 + 1.67 * u(t),
                y: (t) => -1.97 + 0.39 * i + u(t) * (1.23 - 0.39 * i) - 1.12 * arc(u(t)),
                width: 1.48,
                rotation: (t) => 0.4 + 2.23 * u(t),
                opacity: windowed(0.47, at + 1.48, 0.37),
                depth: 0.21,
              },
              effect(gravityPinchSprite, {
                start: at,
                duration: 1.13,
                x: 0.62,
                y: -1.71 + 0.34 * i,
                width: 2.34,
              }),
            ];
          }),
          effect(supportQiSprite, { start: 4.15, duration: 2.27, x: 0, y: -1.55, width: 4.73 }),
          ...include(
            resonant,
            effect(formationSupportSprite, {
              start: 4.51,
              duration: 1.97,
              x: 2.17,
              y: -1.14,
              width: 3.18,
            }),
          ),
        ];
      },
    },
    complete(outcomes.purify, 'Purged iron dust from the meridians', 'tempering-mortar'),
  ],
};
