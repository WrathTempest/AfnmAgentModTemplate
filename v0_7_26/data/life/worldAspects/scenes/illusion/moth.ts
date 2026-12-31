import type { WorldScene } from '../../../../../types/worldScene';
import { bloomsporeRoostmoth } from '../../../../monsters/pillarCreation/bloomsporeRoostmoth';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import * as callings from '../shared/callings';
import { arc, hold, peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const mothScene: WorldScene = {
  id: 'illusion-moth',
  inputs: traveller([callings.seeker, callings.warden, callings.courier], signs.beast),
  steps: [
    {
      kind: 'animation',
      activity: 'Freeing a moth from a crystal',
      duration: 7.6,
      reach: 4.8,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.beast(person);
        const tap = peak(0.73, 1.54, 2.22);
        const breakOut = smoothStep(1.58, 2.58);
        const fly = smoothStep(2.45, 5.05);
        const leave = smoothStep(5.23, 7.21);
        const x = (t: number) => 2.61 - 1.79 * fly(t) + 3.4 * leave(t);
        const lift = (t: number) =>
          0.84 + 2.16 * arc(fly(t)) + 3.16 * leave(t) + 0.21 * Math.sin(t * 7);
        return [
          actor({
            pose: (t) => (tap(t) > 0.61 ? 'offensive' : supportPose(t, 0.29, 7.2)),
            x: (t) => 0.69 * tap(t),
            y: 0,
            lean: (t) => 0.2 * tap(t) - 0.17 * arc(fly(t)),
          }),
          {
            kind: 'sprite',
            image: props.prism,
            x: 2.51,
            y: -1.43,
            width: 2.92,
            opacity: (t) => 1 - breakOut(t),
          },
          effect(prismHitSprite, { start: 1.32, duration: 1.71, x: 2.38, y: -1.77, width: 5.11 }),
          {
            kind: 'figure',
            image: bloomsporeRoostmoth.image,
            x,
            y: -0.15,
            height: 1.72,
            opacity: (t) => hold(t, 0.37, 7.09) * (0.45 + 0.55 * breakOut(t)),
            facing: (t) => (leave(t) > 0.04 ? 'forward' : 'backward'),
            lift,
          },
          {
            kind: 'sprite',
            image: props.lantern,
            x: 0.87,
            y: -1.53,
            width: 1.31,
            rotation: (t) => -0.17 * arc(leave(t)),
            opacity: windowed(4.31, 7.43),
          },
          effect(goldburstSprite, { start: 4.43, duration: 1.37, x: 0.82, y: -1.51, width: 3.52 }),
          ...include(
            resonant,
            effect(petalsSprite, {
              start: 5.13,
              duration: 1.89,
              x,
              y: (t) => -1.68 - lift(t),
              width: 4.65,
            }),
          ),
        ];
      },
    },
    complete(outcomes.lantern, 'Lit a lantern with a moth’s glow', 'illusion-shadows'),
  ],
};
