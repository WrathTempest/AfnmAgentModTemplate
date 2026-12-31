import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { windSprite } from '../../../../vfx/sprites/wind';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, fadeOut, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const fluteScene: WorldScene = {
  id: 'heartland-flute',
  inputs: traveller([callings.healer, callings.warden, callings.scribe], signs.beast),
  steps: [
    {
      kind: 'animation',
      activity: 'Calling a white stag with a flute',
      duration: 7.9,
      reach: 4.7,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.beast(person);
        const play = windowed(0.28, 5.11, 0.99);
        const enter = smoothStep(1.87, 3.42);
        const flee = smoothStep(5.13, 6.86);
        const pick = windowed(5.23, 7.71, 0.87);
        const x = (t: number) => 4.21 - 1.43 * enter(t) + 1.82 * flee(t);
        const jump = (t: number) => 0.69 * arc(enter(t)) + 1.47 * arc(flee(t));
        const alpha = windowed(1.76, 6.72, 0.66);
        const find = smoothStep(4.19, 5.21);
        const take = smoothStep(6.13, 7.44);
        return [
          actor({
            pose: (t) => (play(t) || pick(t) ? 'support' : 'idle'),
            x: (t) => 1.13 * pick(t),
            y: 0,
            lean: (t) => 0.06 * Math.sin(t * 4) * play(t) + 0.27 * pick(t),
            crouch: (t) => 0.52 * pick(t),
          }),
          {
            kind: 'sprite',
            image: props.flute,
            x: 0.91,
            y: (t) => -1.26 - 1.04 * play(t),
            width: (t) => 0.91 + 1.11 * play(t),
            rotation: (t) => 0.94 + 0.09 * Math.sin(t * 4),
            opacity: play,
          },
          ...[1, 1.96, 3.02].map((at): WorldSceneTrack => {
            return effect(windSprite, {
              start: at,
              duration: 1.37,
              x: 1.91,
              y: -2.28,
              width: 3.84,
            });
          }),
          {
            kind: 'figure',
            image: props.grazer,
            x,
            y: -0.08,
            height: 2.97,
            opacity: alpha,
            facing: (t) => (flee(t) > 0 ? 'forward' : 'backward'),
            lift: jump,
          },
          {
            kind: 'sprite',
            image: equipment.herb(person),
            x: (t) => 2.22 - 1.49 * take(t),
            y: (t) => -0.56 - 0.84 * take(t),
            width: (t) => 1.45 * find(t),
            rotation: -0.32,
            opacity: fadeOut(7.24, 7.75),
          },
          ...include(
            resonant,
            effect(petalsSprite, { start: 4.11, duration: 1.94, x: 2.16, y: -1.12, width: 4.5 }),
          ),
        ];
      },
    },
    complete(outcomes.herb, 'Followed a white stag to a healing herb', 'heartland-stag'),
  ],
};
