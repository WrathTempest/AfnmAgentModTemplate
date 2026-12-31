import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { jadeStrikeSprite } from '../../../../vfx/sprites/jade-strike';
import { steelSprite } from '../../../../vfx/sprites/steel';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, beats, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const flyingHammersScene: WorldScene = {
  id: 'tempering-flying-hammers',
  inputs: traveller(
    [callings.smith, callings.sword, callings.scribe],
    signs.broken,
    clue('tempering-flying-hammers', signs.broken, (person) => person.item === 'seal'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Stamping a sword with twin flying hammers',
      duration: 7.53,
      reach: 4.24,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.broken(person);
        const raise = smoothStep(0.47, 1.59);
        const beat = beats([1.87, 2.44, 2.98], [3.07, 3.57, 4.38]);
        const weld = smoothStep(3.59, 4.66);
        const claim = smoothStep(5.41, 6.81);
        return [
          actor({
            pose: (t) => (beat(t) > 0.45 ? 'offensive' : supportPose(t, 0.33, 7.07)),
            x: (t) => 0.33 * beat(t),
            y: 0,
            lift: (t) => 0.74 * (raise(t) - weld(t)),
            lean: (t) => 0.18 * beat(t) - 0.09 * arc(claim(t)),
          }),
          {
            kind: 'sprite',
            image: props.seal,
            x: 0.83,
            y: (t) => -1.59 - 0.85 * raise(t),
            width: 1.09,
            rotation: (t) => 4.1 * raise(t),
            opacity: (t) => 1 - weld(t),
          },
          {
            kind: 'sprite',
            image: equipment.ingot(person),
            x: 2.38,
            y: (t) => -0.41 - 1.17 * raise(t),
            width: 1.51,
            rotation: -0.51,
            opacity: (t) => 1 - weld(t),
          },
          ...[-1, 1].map((d): WorldSceneTrack => {
            return {
              kind: 'sprite',
              image: equipment.hammer(person),
              x: (t) => 2.38 + d * (1.38 - 0.71 * beat(t)),
              y: (t) => -1.12 - raise(t) * 1.83 + 1.44 * beat(t),
              width: 1.54,
              rotation: (t) => d * (0.74 - 1.13 * beat(t)) + 1.19,
              opacity: (t) => 1 - weld(t),
            };
          }),
          ...[2.27, 3.37].map((at): WorldSceneTrack => {
            return effect(goldburstSprite, {
              start: at,
              duration: 1.07,
              x: 2.38,
              y: -1.68,
              width: 4.13,
            });
          }),
          {
            kind: 'sprite',
            image: equipment.sword(person),
            x: (t) => 2.38 - 1.34 * claim(t),
            y: (t) => -1.58 - 0.59 * claim(t) - 0.65 * arc(claim(t)),
            width: (t) => 2.46 * weld(t),
            rotation: (t) => -2.36 - 1.14 * claim(t),
          },
          effect(steelSprite, { start: 4.34, duration: 1.38, x: 2.38, y: -1.58, width: 4.25 }),
          ...include(
            resonant,
            effect(jadeStrikeSprite, {
              start: 5.7,
              duration: 1.38,
              x: 1.46,
              y: -2.29,
              width: 3.51,
            }),
          ),
        ];
      },
    },
    complete(outcomes.blade, 'Forged a blade without touching a hammer'),
  ],
};
