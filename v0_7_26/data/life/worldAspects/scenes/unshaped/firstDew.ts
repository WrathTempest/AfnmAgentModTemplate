import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { monsoonGeyser } from '../../../../vfx/materials/monsoon-geyser';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import * as callings from '../shared/callings';
import { peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const firstDewScene: WorldScene = {
  id: 'unshaped-first-dew',
  inputs: traveller([callings.healer, callings.seeker], signs.pearl),
  steps: [
    {
      kind: 'animation',
      activity: 'Condensing dew from formless qi',
      duration: 7.9,
      reach: 3.9,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.pearl(person);
        const cup = windowed(0.4, 7.47);
        const gather = windowed(1.06, 5.94, 1.02);
        const catchDew = peak(4.56, 5.27, 6.18);
        const drop = smoothStep(4.46, 5.24);
        return [
          actor({
            pose: (t) => (t < 0.34 || t > 7.49 ? 'idle' : 'support'),
            x: (t) => 0.78 * catchDew(t),
            y: 0,
            lift: (t) => 0.54 * gather(t),
            lean: (t) => 0.17 * catchDew(t),
            crouch: (t) => 0.29 * catchDew(t),
          }),
          {
            kind: 'sprite',
            image: props.bowl,
            x: (t) => 1.06 + 0.78 * catchDew(t),
            y: (t) => -1.54 - 0.54 * gather(t) + 0.31 * catchDew(t),
            width: 1.54,
            opacity: cup,
          },
          ...Array.from({ length: resonant ? 7 : 4 }, (_, i) => i).flatMap(
            (i): WorldSceneTrack[] => {
              const u = smoothStep(0.8 + 0.31 * i, 4.31);
              const turn = (t: number) => 4.5 * u(t) + 2.2 * i;
              return [
                {
                  kind: 'sprite',
                  image: props.dew,
                  x: (t) => 1.86 + (1 - u(t)) * 2.35 * Math.cos(turn(t)),
                  y: (t) => -0.62 - 3.37 * u(t) + (1 - u(t)) * 0.6 * Math.sin(turn(t)),
                  width: (t) => 0.53 + 0.11 * u(t),
                  rotation: turn,
                  opacity: windowed(0.73 + 0.29 * i, 4.53),
                },
              ];
            },
          ),
          effect(supportQiSprite, { start: 3.11, duration: 1.69, x: 1.85, y: -3.91, width: 3.46 }),
          {
            kind: 'sprite',
            image: props.dew,
            x: 1.85,
            y: (t) => -4.01 + 2.17 * drop(t),
            width: 1.12,
            opacity: windowed(3.86, 5.61),
          },
          effect(monsoonGeyser, { start: 5.14, duration: 1.34, x: 1.85, y: -2.53, width: 1.94 }),
        ];
      },
    },
    complete(outcomes.dew, 'Caught the first dew on bare stone', 'unshaped-seed'),
  ],
};
