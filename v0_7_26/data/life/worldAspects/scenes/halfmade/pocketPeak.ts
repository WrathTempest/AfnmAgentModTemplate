import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { jadeStrikeSprite } from '../../../../vfx/sprites/jade-strike';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import { windSprite } from '../../../../vfx/sprites/wind';
import * as callings from '../shared/callings';
import { arc, mix, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const pocketPeakScene: WorldScene = {
  id: 'halfmade-pocket-peak',
  inputs: traveller([callings.scribe, callings.smith, callings.courier], signs.ward),
  steps: [
    {
      kind: 'animation',
      activity: 'Folding a mountain into a ward',
      duration: 7.5,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.ward(person);
        const fan = smoothStep(0.41, 1.21);
        const wind = peak(1.13, 1.81, 2.64);
        const catchPeak = smoothStep(4.01, 5.91);
        const brace = peak(5.34, 5.87, 6.61);
        return [
          actor({
            pose: (t) => (wind(t) > 0.42 ? 'offensive' : supportPose(t, 0.33, 6.97)),
            x: (t) => 0.57 * wind(t) - 0.48 * brace(t),
            y: 0,
            lean: (t) => 0.27 * wind(t) - 0.23 * brace(t),
            crouch: (t) => 0.51 * brace(t),
          }),
          {
            kind: 'sprite',
            image: props.fan,
            x: (t) => 0.8 + 0.93 * wind(t),
            y: (t) => -1.47 + 0.27 * wind(t),
            width: (t) => 2.08 * fan(t),
            rotation: (t) => -1.14 * wind(t),
          },
          ...[-1, 1, 0].flatMap((dx, i): WorldSceneTrack[] => {
            const emerge = smoothStep(1.43 + i * 0.42, 2.61 + 0.41 * i);
            const x = (t: number) => mix(2.37 + dx * 0.84, 0.86, catchPeak(t));
            const w = (t: number) => (dx ? 1.57 : 2.12) * (emerge(t) - catchPeak(t));
            return [
              {
                kind: 'shadow',
                x,
                y: 0,
                width: 1.83,
                opacity: (t) => 0.39 * (emerge(t) - catchPeak(t)),
              },
              {
                kind: 'sprite',
                image: props.ledge,
                x,
                y: (t) =>
                  -0.71 -
                  (dx ? 0 : 1.02) * emerge(t) -
                  0.71 * catchPeak(t) -
                  1.09 * arc(catchPeak(t)),
                width: w,
                rotation: 0.52 * dx,
                depth: -0.1,
              },
            ];
          }),
          effect(windSprite, { start: 1.47, duration: 1.61, x: 1.82, y: -1.06, width: 4.33 }),
          effect(supportCloudSprite, { start: 5.36, duration: 1.94, x: 0, y: -1.47, width: 5.18 }),
          ...include(
            resonant,
            effect(jadeStrikeSprite, {
              start: 4.07,
              duration: 1.64,
              x: 2.13,
              y: -1.49,
              width: 3.74,
            }),
          ),
        ];
      },
    },
    complete(outcomes.ward, 'Sealed a painted mountain inside a fan'),
  ],
};
