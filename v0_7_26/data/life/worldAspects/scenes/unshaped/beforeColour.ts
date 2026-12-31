import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { jadeConduit } from '../../../../vfx/materials/jade-conduit';
import { jadeStrikeSprite } from '../../../../vfx/sprites/jade-strike';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import * as callings from '../shared/callings';
import { arc, ease, hold, mix, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const beforeColourScene: WorldScene = {
  id: 'unshaped-before-colour',
  inputs: traveller([callings.healer, callings.scribe, callings.smith], signs.ore),
  steps: [
    {
      kind: 'animation',
      activity: 'Separating the first colours of qi',
      duration: 7.4,
      reach: 3.8,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.ore(person);
        const push = windowed(0.64, 4.21);
        const split = smoothStep(2.34, 3.21);
        const take = smoothStep(4.91, 6.8);
        return [
          actor({
            pose: (t) =>
              t < 0.48 || t > 6.91
                ? 'idle'
                : split(t) > 0 && split(t) < 1
                  ? 'offensive'
                  : 'support',
            x: (t) => 0.53 * push(t),
            y: 0,
            lean: (t) => 0.27 * push(t) - 0.19 * arc(take(t)),
          }),
          {
            kind: 'sprite',
            image: props.prism,
            x: 2.25,
            y: -1.84,
            width: 1.86,
            rotation: (t) => 0.37 * t,
            opacity: windowed(0.54, 3.2),
          },
          {
            kind: 'shadow',
            x: 2.25,
            y: 0,
            width: 1.85,
            opacity: (t) => 0.49 * hold(t, 0.41, 5.77),
          },
          effect(prismHitSprite, { start: 2.43, duration: 1.28, x: 2.31, y: -1.79, width: 4.12 }),
          ...[props.ruby, props.jade, props.amethyst].flatMap((key, i): WorldSceneTrack[] => {
            const a = (t: number) => (i - 1) * 1.9 + 0.59 * (t - 3.21);
            const draw = (t: number) => (i === 1 ? take(t) : 0);
            return [
              {
                kind: 'sprite',
                image: key,
                x: (t) => mix(2.25 + 1.32 * split(t) * Math.sin(a(t)), 0.78, draw(t)),
                y: (t) => mix(-1.81 - 1.29 * split(t) * Math.cos(a(t)), -1.54, draw(t)),
                width: 1.06,
                rotation: (t) => 0.31 * t,
                opacity: (t) => split(t) - ease(t, i === 1 ? 6.75 : 4.81, i === 1 ? 7.13 : 5.74),
              },
            ];
          }),
          effect(resonant ? jadeStrikeSprite : jadeConduit, {
            start: 4.83,
            duration: 1.76,
            x: 1.91,
            y: -1.42,
            width: 3.49,
            facing: 'backward',
          }),
        ];
      },
    },
    complete(outcomes.jade, 'Drew a jade thread from colourless qi', 'unshaped-four-corners'),
  ],
};
