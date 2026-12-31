import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import * as callings from '../shared/callings';
import { ease, hold, mix, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const windScriptScene: WorldScene = {
  id: 'sky-wind-script',
  inputs: traveller(
    [callings.scribe, callings.seeker, callings.healer],
    signs.manual,
    clue('sky-wind-script', signs.manual, (person) => person.item === 'book'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Writing a scripture in the clouds',
      duration: 8.7,
      reach: 3.9,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.manual(person);
        const read = windowed(0.4, 3.2);
        const draw = windowed(1.03, 4.53, 0.92);
        const rise = windowed(4.15, 8.44, 1.41);
        const lift = (t: number) => rise(t) * (2.48 + 0.24 * Math.sin(4 * t));
        return [
          actor({
            pose: (t) => (read(t) || draw(t) || rise(t) ? 'support' : 'idle'),
            x: 0,
            y: 0,
            lift,
            lean: (t) => 0.18 * draw(t),
            crouch: (t) => 0.41 * rise(t),
          }),
          {
            kind: 'sprite',
            image: props.book,
            x: 0.73,
            y: -1.41,
            width: 1.53,
            rotation: 0.16,
            opacity: read,
          },
          {
            kind: 'sprite',
            image: props.brush,
            x: (t) => 1.52 + 0.83 * Math.cos(t * 5),
            y: (t) => -2.47 + 0.84 * Math.sin(t * 4),
            width: 1.79,
            rotation: (t) => -0.28 * Math.cos(5 * t),
            opacity: draw,
          },
          ...[-1, 0, 1].flatMap((i): WorldSceneTrack[] => {
            const u = (t: number) => ease(t - i * 0.39, 3.35, 5.74);
            const x = (t: number) => mix(1.85 + 0.63 * i, 1.94 * i, u(t));
            return [
              {
                kind: 'sprite',
                image: props.jadeScript,
                x,
                y: (t) => -2.71 - 1.85 * u(t) - 0.64 * i * u(t),
                width: 0.96,
                opacity: (t) => hold(t - i * 0.5, 2.15, 7.62),
              },
              effect(inscriptionSprite, {
                start: i * 0.39 + 2.95,
                duration: 1.65,
                x,
                y: -3.64,
                width: 2.66,
              }),
            ];
          }),
          effect(supportQiSprite, { start: 4.02, duration: 2.87, x: 0, y: -1.85, width: 5.26 }),
          ...include(
            resonant,
            effect(formationSupportSprite, {
              start: 5.36,
              duration: 2.59,
              x: 0,
              y: -3.24,
              width: 6.48,
              opacity: 0.84,
              depth: -0.32,
            }),
          ),
        ];
      },
    },
    complete(outcomes.breakthrough, 'Reached a breakthrough through cloud calligraphy'),
  ],
};
