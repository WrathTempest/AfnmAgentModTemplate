import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { jadeConduit } from '../../../../vfx/materials/jade-conduit';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { qiAttackSprite } from '../../../../vfx/sprites/qi-attack';
import * as callings from '../shared/callings';
import { hold, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, echo, effect } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const breathScene: WorldScene = {
  id: 'unshaped-breath',
  inputs: traveller(
    [callings.seeker, callings.sword],
    signs.pearl,
    clue('unshaped-breath', signs.pearl, (p) => p.item === 'pearl'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Filling a bare meridian with one breath',
      duration: 8.5,
      reach: 3.6,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.pearl(person);
        const inhale = smoothStep(0.61, 3.71);
        const out = smoothStep(4.07, 6.84);
        const lift = windowed(1.51, 7.6, 1.29);
        const p = (t: number) => inhale(t) - out(t);
        return [
          actor({
            pose: (t) => (t < 0.41 || t > 7.81 ? 'idle' : 'support'),
            x: 0,
            y: 0,
            lift: (t) => 1.31 * lift(t),
            lean: (t) => -0.12 * p(t),
            crouch: (t) => 0.33 * lift(t),
          }),
          ...[-1, 1].flatMap((d): WorldSceneTrack[] => {
            const offset = (t: number) => 2.53 * (1 - inhale(t)) + 2.89 * out(t);
            return [
              echo({
                pose: 'support',
                x: (t) => d * offset(t),
                y: -0.17,
                opacity: (t) => 0.36 * hold(t, 0.61, 6.99),
                facing: -d > 0 ? 'forward' : 'backward',
                lift: (t) => 1.31 * lift(t),
              }),
              effect(jadeConduit, {
                start: 4.13,
                duration: 2.31,
                x: d * 1.42,
                y: -0.42,
                width: 3.18,
                facing: d > 0 ? 'forward' : 'backward',
              }),
            ];
          }),
          {
            kind: 'sprite',
            image: props.pearl,
            x: (t) => 0.76 * (1 - inhale(t)),
            y: (t) => -1.59 - 1.49 * inhale(t),
            width: (t) => 1.33 - 0.62 * inhale(t),
            opacity: windowed(0.35, 4.3),
          },
          effect(formationSupportSprite, {
            start: 2.39,
            duration: 2.71,
            x: 0,
            y: -2.34,
            width: 5.37,
          }),
          effect(resonant ? goldburstSprite : qiAttackSprite, {
            start: 4.09,
            duration: 2.72,
            x: 0,
            y: -2.49,
            width: 6.43,
          }),
        ];
      },
    },
    complete(outcomes.breakthrough, 'Opened a meridian with formless qi'),
  ],
};
