import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { lightningSprite } from '../../../../vfx/sprites/lightning';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import * as callings from '../shared/callings';
import { arc, beats, envelope, mix, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const hatchScene: WorldScene = {
  id: 'everblack-hatch',
  inputs: traveller([callings.warden, callings.healer, callings.courier], signs.beast, signs.noPet),
  steps: [
    {
      kind: 'animation',
      activity: 'Sheltering an egg from ruby lightning',
      duration: 7.42,
      reach: 4.41,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.beast(person);
        const rush = envelope(1.33, 2.28, 4.8, 6.79);
        const brace = beats([2.21, 2.86, 3.41], [3.43, 3.94, 4.72]);
        const roof = windowed(1.66, 4.89, 0.53);
        const pick = smoothStep(4.52, 5.32);
        const x = (t: number) => 1.73 * rush(t);
        return [
          actor({
            pose: (t) => (brace(t) > 0.37 ? 'hit' : rush(t) > 0.05 ? 'support' : 'idle'),
            x,
            y: 0,
            lift: (t) => 0.68 * arc(rush(t)),
            lean: (t) => 0.25 * brace(t),
            crouch: (t) => 0.44 * roof(t),
          }),
          { kind: 'shadow', x: 2.62, y: 0, width: 2.43, opacity: (t) => 0.42 * (1 - pick(t)) },
          {
            kind: 'sprite',
            image: props.basket,
            x: 2.62,
            y: -0.61,
            width: 2.16,
            opacity: (t) => 1 - pick(t),
            depth: -0.12,
          },
          {
            kind: 'sprite',
            image: props.egg,
            x: (t) => mix(2.62, x(t) + 0.74, pick(t)),
            y: (t) => -1.04 - 0.49 * pick(t) - 0.65 * arc(rush(t)),
            width: 1.27,
            rotation: (t) => 0.08 * Math.sin(28 * t) * brace(t),
          },
          {
            kind: 'sprite',
            image: props.fan,
            x: (t) => x(t) + 0.61,
            y: (t) => -2.76 + 0.43 * brace(t),
            width: (t) => 2.94 * roof(t),
            rotation: (t) => 0.09 * brace(t),
            opacity: roof,
          },
          ...[2.39, 3.46].flatMap((beat): WorldSceneTrack[] => {
            return [
              effect(lightningSprite, {
                start: beat,
                duration: 1.03,
                x: 2.45,
                y: -4.73,
                width: 4.36,
              }),
              effect(goldburstSprite, {
                start: beat + 0.29,
                duration: 0.87,
                x: 2.43,
                y: -2.83,
                width: 3.52,
              }),
            ];
          }),
          ...include(
            resonant,
            effect(supportCloudSprite, {
              start: 2.33,
              duration: 2.38,
              x: 2.29,
              y: -1.79,
              width: 4.91,
              opacity: 0.76,
            }),
          ),
        ];
      },
    },
    complete(outcomes.egg, 'Rescued an egg from a lightning strike'),
  ],
};
