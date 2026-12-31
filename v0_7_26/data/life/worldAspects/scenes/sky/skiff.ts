import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { windSprite } from '../../../../vfx/sprites/wind';
import * as callings from '../shared/callings';
import { arc, mix, pulse, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const skiffScene: WorldScene = {
  id: 'sky-skiff',
  inputs: traveller([callings.courier, callings.outlaw, callings.seeker], signs.parcel),
  steps: [
    {
      kind: 'animation',
      activity: 'Guiding a drifting skiff with a fan',
      duration: 7.9,
      reach: 4.7,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.parcel(person);
        const sweep = (t: number) =>
          pulse(t, 0.72, 1.51, 2.11) + pulse(t, 2.39, 3.11, 3.78) + pulse(t, 4.03, 4.81, 5.64);
        const land = smoothStep(1.23, 5.83);
        const take = smoothStep(5.98, 7.34);
        const x = (t: number) => 4.09 - 1.67 * land(t);
        const y = (t: number) => -4.36 + 3.82 * land(t) - 0.67 * sweep(t);
        return [
          actor({
            pose: (t) => (sweep(t) > 0.48 ? 'offensive' : supportPose(t, 0.31, 7.47)),
            x: (t) => 0.54 * sweep(t) + 0.88 * arc(take(t)),
            y: 0,
            lean: (t) => 0.18 * sweep(t),
            crouch: (t) => 0.46 * arc(take(t)),
          }),
          {
            kind: 'sprite',
            image: props.fan,
            x: (t) => 0.74 + 0.75 * sweep(t),
            y: (t) => -2.61 + 1.16 * sweep(t),
            width: 1.89,
            rotation: (t) => sweep(t) * 1.8 - 0.62,
            opacity: windowed(0.31, 5.74),
          },
          {
            kind: 'shadow',
            x,
            y: 0,
            width: 3.31,
            opacity: (t) => 0.37 * land(t) * (1 - take(t)),
          },
          {
            kind: 'sprite',
            image: props.skiff,
            x,
            y,
            width: 3.42,
            rotation: (t) => 0.17 * sweep(t),
            opacity: windowed(0.17, 7.42),
            depth: -0.2,
          },
          {
            kind: 'sprite',
            image: props.scroll,
            x: (t) => mix(x(t), 0.75, take(t)),
            y: (t) => y(t) - 0.55 - 0.39 * take(t) - 1.58 * arc(take(t)),
            width: 1.25,
            rotation: (t) => take(t) * 4,
            opacity: windowed(0.36, 7.64),
          },
          {
            kind: 'sprite',
            image: props.tally,
            x: (t) => mix(x(t), 0.75, take(t)),
            y: (t) => y(t) - 0.53 - 0.39 * take(t) - 1.58 * arc(take(t)),
            width: 0.67,
            rotation: (t) => 0.65 + take(t) * 4,
            opacity: windowed(0.45, 7.56),
            depth: 0.25,
          },
          ...[1.15, 2.78, 4.47].map((at): WorldSceneTrack => {
            return effect(windSprite, { start: at, duration: 1.16, x, y: -2.33, width: 4.79 });
          }),
          ...include(
            resonant,
            effect(inscriptionSprite, {
              start: 5.91,
              duration: 1.42,
              x: 1.63,
              y: -2.76,
              width: 3.68,
            }),
          ),
        ];
      },
    },
    complete(outcomes.tally, 'Landed a skiff carrying a sealed letter', 'sky-throne'),
  ],
};
