import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { monsoonGeyser } from '../../../../vfx/materials/monsoon-geyser';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import { windSprite } from '../../../../vfx/sprites/wind';
import * as callings from '../shared/callings';
import { arc, beats, envelope, fadeOut, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const soundingBellScene: WorldScene = {
  id: 'ice-sounding-bell',
  inputs: traveller([callings.seeker, callings.warden, callings.courier], signs.friend),
  steps: [
    {
      kind: 'animation',
      activity: 'Sounding the ice with a bell',
      duration: 7.6,
      reach: 3.8,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.friend(person);
        const cut = peak(0.37, 1.07, 1.69);
        const ring = beats([1.6, 2.48, 3.09], [2.99, 3.62, 4.32]);
        const hole = envelope(1, 1.57, 6.28, 7.48);
        const rise = smoothStep(4.04, 5.31);
        const take = smoothStep(5.58, 6.89);
        return [
          actor({
            pose: (t) => (cut(t) > 0.4 ? 'offensive' : supportPose(t, 0.42, 6.94)),
            x: (t) => 0.52 * cut(t) + 0.22 * ring(t),
            y: 0,
            lean: (t) => 0.17 * cut(t) + 0.1 * ring(t) - 0.21 * arc(rise(t)),
            crouch: (t) => 0.46 * ring(t),
          }),
          { kind: 'shadow', x: 2.33, y: 0, width: 2.31, opacity: (t) => 0.55 * hole(t) },
          {
            kind: 'sprite',
            image: props.iceShard,
            x: 2.33,
            y: -0.61,
            width: 1.66,
            rotation: 0.34,
            opacity: fadeOut(1.05, 1.39),
          },
          effect(prismHitSprite, { start: 0.94, duration: 1.11, x: 2.33, y: -0.86, width: 3.73 }),
          {
            kind: 'sprite',
            image: props.openPool,
            x: 2.33,
            y: -0.46,
            width: (t) => 1.66 * hole(t),
            rotation: (t) => t,
            opacity: 0.84,
            depth: -0.22,
          },
          {
            kind: 'sprite',
            image: props.bell,
            x: (t) => 0.83 + 0.66 * ring(t),
            y: (t) => -1.68 + 0.69 * ring(t),
            width: 1.17,
            rotation: (t) => 0.76 * ring(t),
            opacity: envelope(1.32, 1.91, 3.89, 4.42),
          },
          ...(resonant ? [2.19, 2.77, 3.37] : [2.19, 3.37]).map((beat): WorldSceneTrack =>
            effect(windSprite, { start: beat, duration: 0.85, x: 2.33, y: -0.45, width: 3.17 }),
          ),
          effect(monsoonGeyser, {
            start: 3.81,
            duration: 1.85,
            x: 2.33,
            y: -1.96,
            width: 2.79,
            depth: -0.11,
          }),
          {
            kind: 'sprite',
            image: props.pearl,
            x: (t) => 2.33 - 1.61 * take(t),
            y: (t) => -0.41 - 2.74 * rise(t) + 1.7 * take(t) - 0.73 * arc(take(t)),
            width: (t) => 1.15 * rise(t),
            opacity: fadeOut(6.93, 7.52),
          },
        ];
      },
    },
    complete(outcomes.pearl, 'Drew a pearl from under the ice', 'ice-lotus-thaw'),
  ],
};
