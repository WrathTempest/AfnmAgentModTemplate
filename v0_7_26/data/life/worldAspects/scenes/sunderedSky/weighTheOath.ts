import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, mix, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const weighTheOathScene: WorldScene = {
  id: 'sunderedSky-weigh-the-oath',
  inputs: traveller([callings.scribe, callings.outlaw, callings.courier], signs.debt),
  steps: [
    {
      kind: 'animation',
      activity: 'Weighing an oath against gold',
      duration: 7.69,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.debt(person);
        const offer = smoothStep(0.61, 2.43);
        const tip = smoothStep(2.47, 3.88);
        const issue = smoothStep(4.08, 5.32);
        const take = smoothStep(5.32, 6.86);
        const tilt = (t: number) => 0.45 - 0.94 * tip(t) + 0.15 * arc(tip(t)) * Math.sin(8 * t);
        const bow = (t: number) => offer(t) - issue(t);
        return [
          actor({
            pose: (t) => supportPose(t, 0.28, 6.97),
            x: (t) => 0.28 * arc(offer(t)),
            y: 0,
            lean: (t) => 0.38 * bow(t),
            crouch: (t) => 0.53 * bow(t),
          }),
          { kind: 'shadow', x: 2.23, y: 0, width: 2.21, opacity: (t) => 0.45 * (1 - take(t)) },
          {
            kind: 'sprite',
            image: props.fork,
            x: 2.23,
            y: -1.32,
            width: 2.13,
            opacity: (t) => 1 - take(t),
            depth: -0.14,
          },
          {
            kind: 'sprite',
            image: props.flute,
            x: 2.23,
            y: -2.67,
            width: 2.51,
            rotation: (t) => 0.79 + tilt(t),
            opacity: (t) => 1 - take(t),
          },
          ...[-1, 1].flatMap((side): WorldSceneTrack[] => {
            const y = (t: number) => -2.39 + side * 1.16 * Math.sin(tilt(t));
            const x = (t: number) => 2.23 + side * 1.16 * Math.cos(tilt(t));
            return [
              {
                kind: 'sprite',
                image: props.bowl,
                x,
                y,
                width: 1.31,
                opacity: (t) => 1 - take(t),
                depth: 0.19,
              },
              side === 1
                ? {
                    kind: 'sprite',
                    image: equipment.ingot(person),
                    x,
                    y: (t) => y(t) - 0.37,
                    width: 0.98,
                    rotation: -0.55,
                    opacity: (t) => 1 - issue(t),
                  }
                : {
                    kind: 'sprite',
                    image: props.scroll,
                    x: (t) => mix(0.67, x(t), offer(t)),
                    y: (t) => mix(-1.37, y(t) - 0.41, offer(t)) - 0.98 * arc(offer(t)),
                    width: 1.04,
                    rotation: 0.27,
                    opacity: (t) => 1 - issue(t),
                  },
            ];
          }),
          {
            kind: 'sprite',
            image: props.seal,
            x: (t) => mix(2.23, 0.73, take(t)),
            y: (t) => -2.68 + 1.26 * take(t) - 1.24 * arc(take(t)),
            width: (t) => 1.29 * issue(t),
            rotation: (t) => issue(t) * 2 * Math.PI,
            depth: 0.22,
          },
          effect(formationSupportSprite, {
            start: 3.94,
            duration: 1.82,
            x: 2.23,
            y: -2.61,
            width: resonant ? 5.62 : 4.49,
          }),
        ];
      },
    },
    complete(
      outcomes.seal,
      'Won the broken court’s seal with a written oath',
      'sunderedSky-thunder-writ',
    ),
  ],
};
