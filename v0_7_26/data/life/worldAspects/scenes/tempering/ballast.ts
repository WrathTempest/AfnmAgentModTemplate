import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { rootRampart } from '../../../../vfx/materials/root-rampart';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { envelope, hold, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const ballastScene: WorldScene = {
  id: 'tempering-ballast',
  inputs: traveller([callings.seeker, callings.smith, callings.scribe], signs.mastery),
  steps: [
    {
      kind: 'animation',
      activity: 'Balancing ingots against a gravity fold',
      duration: 7.2,
      reach: 3.12,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.mastery(person);
        const heavy = envelope(0.8, 2.59, 3.14, 4.62);
        const rise = windowed(3.18, 6.77, 1.02);
        const turn = smoothStep(3.94, 5.98);
        return [
          actor({
            pose: (t) => (heavy(t) > 0.73 ? 'hit' : supportPose(t, 0.39, 6.9)),
            x: 0,
            y: 0,
            lift: (t) => 1.91 * rise(t),
            lean: (t) => -0.11 * heavy(t),
            crouch: (t) => 0.59 * heavy(t),
          }),
          ...[-1, 1].flatMap((d): WorldSceneTrack[] => {
            const a = (t: number) => (d * Math.PI) / 2 + turn(t) * Math.PI;
            const x = (t: number) => Math.sin(a(t)) * 1.84;
            const y = (t: number) =>
              -1.49 + heavy(t) * 0.83 - rise(t) * (1.64 + Math.cos(a(t)) * 1.8);
            return [
              {
                kind: 'sprite',
                image: equipment.ingot(person),
                x,
                y,
                width: 1.63,
                rotation: (t) => -0.62 + d * 0.18 * heavy(t),
                opacity: windowed(0.23, 6.88),
                depth: d * 0.14,
              },
              {
                kind: 'shadow',
                x,
                y: 0,
                width: 1.92,
                opacity: (t) => 0.42 * hold(t, 0.23, 6.88) * (1 - rise(t) * 0.75),
              },
              effect(rootRampart, {
                start: 1.83,
                duration: 1.47,
                x: d * 1.8,
                y: -1.36,
                width: 2.72,
              }),
            ];
          }),
          effect(supportQiSprite, { start: 3.15, duration: 1.9, x: 0, y: -1.78, width: 4.21 }),
          ...include(
            resonant,
            effect(formationSupportSprite, {
              start: 4.76,
              duration: 1.96,
              x: 0,
              y: -2.25,
              width: 4.32,
              depth: -0.26,
            }),
          ),
        ];
      },
    },
    complete(outcomes.insight, 'Learned the weight of the iron fold', 'tempering-crucible'),
  ],
};
