import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { windSprite } from '../../../../vfx/sprites/wind';
import * as callings from '../shared/callings';
import { arc, ease, fadeOut, hold, mix, peak, pulse, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const tabletsScene: WorldScene = {
  id: 'sky-tablets',
  inputs: traveller([callings.scribe, callings.seeker, callings.courier], signs.manual),
  steps: [
    {
      kind: 'animation',
      activity: 'Catching a falling jade scripture',
      duration: 7.9,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.manual(person);
        const move = windowed(0.51, 7.41, 1.85);
        const leap = peak(1.26, 2.47, 3.73);
        const bind = smoothStep(4.24, 5.91);
        const x = (t: number) => 1.81 * move(t);
        return [
          actor({
            pose: (t) => (leap(t) > 0.54 ? 'offensive' : move(t) ? 'support' : 'idle'),
            x,
            y: 0,
            lift: (t) => 2.26 * leap(t),
            lean: (t) => 0.23 * arc(move(t)),
            crouch: (t) => 0.54 * pulse(t, 3.53, 3.89, 4.6),
          }),
          ...[-1, 0, 1].map((i): WorldSceneTrack => {
            const fall = (t: number) => ease(t - i * 0.32, 0.61, 2.81);
            return {
              kind: 'sprite',
              image: props.jadeScript,
              x: (t) => x(t) + 0.73 + i * 1.04 * (1 - bind(t)),
              y: (t) => mix(-6.61, -1.73 - 2.26 * leap(t), fall(t)),
              width: 1.07,
              rotation: (t) => i * (1 - fall(t)) * 6.1,
              opacity: (t) => hold(t - i * 0.21, 0.42, 5.68),
            };
          }),
          effect(windSprite, { start: 1.11, duration: 1.43, x: 1.41, y: -1.31, width: 4.38 }),
          {
            kind: 'sprite',
            image: props.jadeBook,
            x: (t) => x(t) + 0.73,
            y: -1.56,
            width: (t) => 1.96 * bind(t),
            opacity: fadeOut(6.94, 7.64),
          },
          ...include(
            resonant,
            effect(inscriptionSprite, {
              start: 4.37,
              duration: 2.07,
              x: 2.44,
              y: -2.98,
              width: 3.76,
            }),
          ),
        ];
      },
    },
    complete(outcomes.manual, 'Recovered three tablets of a sky scripture', 'sky-wind-script'),
  ],
};
