import type { WorldScene } from '../../../../../types/worldScene';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { silkSeverSprite } from '../../../../vfx/sprites/silk-sever';
import * as callings from '../shared/callings';
import { hold, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, echo, effect } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const shadowNameScene: WorldScene = {
  id: 'unshaped-shadow-name',
  inputs: traveller(
    [callings.seeker, callings.scribe, callings.healer],
    signs.curse,
    clue('unshaped-shadow-name', signs.curse, signs.curse),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Giving a loose shadow its own name',
      duration: 8.2,
      reach: 4.1,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.curse(person);
        const bow = windowed(1.32, 4.4, 0.81);
        const step = windowed(4.36, 7.38);
        const free = smoothStep(3.38, 5.61);
        const rise = smoothStep(5.66, 7.72);
        return [
          actor({
            pose: (t) => (t < 0.44 || t > 7.63 ? 'idle' : 'support'),
            x: (t) => 0.31 * bow(t) - 0.67 * step(t),
            y: 0,
            lean: (t) => 0.35 * bow(t),
            crouch: (t) => 0.73 * bow(t),
          }),
          echo({
            pose: (t) => (free(t) < 0.63 ? 'hit' : 'support'),
            x: (t) => 0.19 + 2.36 * free(t),
            y: -0.14,
            opacity: (t) => (resonant ? 0.71 : 0.39) * hold(t, 0.62, 7.7),
            facing: 'backward',
            lift: (t) => 3 * rise(t),
          }),
          {
            kind: 'sprite',
            image: props.paper,
            x: 1.55,
            y: -0.47,
            width: 1.81,
            rotation: 0.12,
            opacity: windowed(0.92, 4.16),
          },
          {
            kind: 'sprite',
            image: props.brush,
            x: (t) => 1.47 + 0.44 * Math.sin(t * 5.52),
            y: (t) => -1.14 + 0.13 * Math.cos(t * 9.71),
            width: 1.33,
            rotation: 0.92,
            opacity: bow,
            depth: 0.28,
          },
          {
            kind: 'sprite',
            image: props.jadeScript,
            x: (t) => 1.57 + 0.96 * free(t),
            y: (t) => -0.48 - 1.32 * free(t) - 2.89 * rise(t),
            width: 1.42,
            rotation: 0.12,
            opacity: windowed(2.61, 7.48),
          },
          effect(inscriptionSprite, {
            start: 2.71,
            duration: 1.92,
            x: 1.57,
            y: -0.69,
            width: 3.57,
          }),
          effect(silkSeverSprite, { start: 4.42, duration: 1.41, x: 1.03, y: -0.74, width: 3.83 }),
          effect(goldburstSprite, { start: 5.78, duration: 1.86, x: 2.55, y: -2.82, width: 4.93 }),
        ];
      },
    },
    complete(outcomes.purify, 'Freed a shadow with a name written in qi'),
  ],
};
