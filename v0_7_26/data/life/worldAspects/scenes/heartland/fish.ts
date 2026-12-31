import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { monsoonGeyser } from '../../../../vfx/materials/monsoon-geyser';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, hold, peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const fishScene: WorldScene = {
  id: 'heartland-fish',
  inputs: traveller([callings.seeker, callings.healer, callings.warden], signs.medicine),
  steps: [
    {
      kind: 'animation',
      activity: 'Luring a pearl carp with a pill',
      duration: 7.7,
      reach: 4.4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.medicine(person);
        const toss = smoothStep(0.62, 2.12);
        const leap = smoothStep(1.95, 4.43);
        const cast = (t: number) => arc(toss(t));
        const flinch = peak(2.81, 3.32, 4.25);
        const caught = peak(5.11, 5.62, 6.38);
        const x = (t: number) => 1.37 + 2.68 * leap(t);
        const y = (t: number) => -1.19 - 2.45 * arc(leap(t));
        const give = smoothStep(3.24, 5.63);
        return [
          actor({
            pose: (t) => (flinch(t) > 0.39 ? 'hit' : supportPose(t, 0.35, 6.81)),
            x: (t) => 0.52 * cast(t) - 0.41 * flinch(t) + 0.32 * caught(t),
            y: 0,
            lean: (t) => 0.21 * cast(t) - 0.16 * flinch(t),
            crouch: (t) => 0.48 * caught(t),
          }),
          {
            kind: 'sprite',
            image: props.openPool,
            x: 2.69,
            y: -1.19,
            width: (t) => 2.63 * hold(t, 0.27, 6.76, 1.1),
            rotation: (t) => t * 0.73,
            opacity: 0.91,
            depth: -0.17,
          },
          {
            kind: 'sprite',
            image: equipment.pill(person),
            x: (t) => 0.73 + 2.24 * toss(t),
            y: (t) => -1.45 + 0.26 * toss(t) - 1.87 * cast(t),
            width: 0.72,
            opacity: windowed(0.26, 2.43, 0.24),
          },
          {
            kind: 'sprite',
            image: props.fish,
            x,
            y,
            width: 2.48,
            rotation: (t) => -0.98 + leap(t) * 2,
            opacity: windowed(1.94, 4.46, 0.35),
          },
          ...[1.76, 4.02].map((at): WorldSceneTrack => {
            return effect(monsoonGeyser, {
              start: at,
              duration: 1.34,
              x: at < 2 ? 1.9 : 3.48,
              y: -1.06,
              width: 2.6,
            });
          }),
          {
            kind: 'sprite',
            image: props.pearl,
            x: (t) => 2.8 - give(t) * 1.94,
            y: (t) => -3.49 + 2.32 * give(t) - 1.35 * arc(give(t)),
            width: 1.02,
            opacity: windowed(3.08, 6.93),
          },
          ...include(
            resonant,
            effect(goldburstSprite, {
              start: 5.24,
              duration: 1.29,
              x: 0.86,
              y: -1.28,
              width: 3.51,
            }),
          ),
        ];
      },
    },
    complete(outcomes.pearl, 'Traded a pill for a pearl carp’s treasure', 'heartland-tithe'),
  ],
};
