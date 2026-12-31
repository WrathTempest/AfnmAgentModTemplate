import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { frostSprite } from '../../../../vfx/sprites/frost';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import { steelSprite } from '../../../../vfx/sprites/steel';
import { windSprite } from '../../../../vfx/sprites/wind';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, ease, envelope, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const runnerScene: WorldScene = {
  id: 'ice-runner',
  inputs: traveller([callings.sword, callings.courier, callings.outlaw], signs.blade),
  steps: [
    {
      kind: 'animation',
      activity: 'Riding a blade across glacier glass',
      duration: 7.35,
      reach: 5.4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.blade(person);
        const launch = smoothStep(0.44, 1.57);
        const race = smoothStep(1.41, 3.44);
        const brake = smoothStep(3.7, 4.61);
        const back = smoothStep(4.91, 6.68);
        const x = (t: number) => -0.91 * launch(t) + 4.64 * race(t) - 3.73 * back(t);
        const fly = (t: number) => launch(t) - back(t);
        const lift = (t: number) => 0.54 * fly(t) + 1.19 * arc(race(t)) + 0.47 * arc(back(t));
        const hit = peak(2.29, 2.93, 3.57);
        return [
          actor({
            pose: (t) => (hit(t) > 0.47 ? 'offensive' : fly(t) > 0.02 ? 'support' : 'idle'),
            x,
            y: 0,
            lift,
            lean: (t) => 0.25 * arc(race(t)) - 0.19 * arc(brake(t)) - 0.17 * arc(back(t)),
            facing: (t) => (t > 4.86 && t < 6.61 ? 'backward' : 'forward'),
            crouch: (t) => 0.39 * arc(brake(t)),
          }),
          {
            kind: 'sprite',
            image: equipment.sword(person),
            x,
            y: (t) => -lift(t) + 0.16,
            width: 2.55,
            rotation: (t) => -2.36 - 0.18 * arc(race(t)) + 0.26 * arc(brake(t)),
            opacity: fly,
          },
          { kind: 'shadow', x: 4.08, y: 0, width: 2.52, opacity: (t) => 0.41 * (1 - race(t)) },
          ...[-1, 1].map((side): WorldSceneTrack => {
            return {
              kind: 'sprite',
              image: props.iceShard,
              x: 4.04 + side * 0.38,
              y: (t) => -5.62 + 3.8 * ease(t, 1.3, 3.21),
              width: 1.74,
              rotation: side * 0.34,
              opacity: envelope(0.36, 1.07, 2.96, 3.39),
              depth: -0.16,
            };
          }),
          effect(windSprite, {
            start: 1.36,
            duration: 1.86,
            x: (t) => x(t) - 1.06,
            y: (t) => 0.1 - lift(t),
            width: 4.04,
          }),
          effect(steelSprite, {
            start: 2.59,
            duration: 1.17,
            x: 3.63,
            y: -2.74,
            width: resonant ? 6.3 : 4.81,
          }),
          effect(prismHitSprite, { start: 2.95, duration: 1.26, x: 4.22, y: -2.41, width: 4.37 }),
          effect(frostSprite, {
            start: 3.49,
            duration: 1.33,
            x: (t) => x(t) + 0.36,
            y: -0.91,
            width: 3.77,
            depth: -0.09,
          }),
        ];
      },
    },
    complete(outcomes.insight, 'Cut through a falling shelf of ice', 'ice-glass-duel'),
  ],
};
