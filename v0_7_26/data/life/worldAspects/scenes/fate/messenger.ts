import type { WorldScene } from '../../../../../types/worldScene';
import { silkKnotSprite } from '../../../../vfx/sprites/silk-knot';
import * as callings from '../shared/callings';
import { arc, peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const messengerScene: WorldScene = {
  id: 'fate-messenger',
  inputs: traveller([callings.courier, callings.scribe, callings.healer], signs.friend),
  steps: [
    {
      kind: 'animation',
      activity: 'Sending a letter along a red thread',
      duration: 7.9,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.friend(person);
        const send = smoothStep(1.53, 3.19);
        const back = smoothStep(4.11, 6.28);
        const curve = (t: number) => send(t) - back(t);
        const pull = peak(4.96, 5.81, 6.7);
        const x = (t: number) => 0.71 + 2.96 * curve(t);
        const y = (t: number) => -1.64 - 2.28 * curve(t);
        return [
          actor({
            pose: (t) => (t > 1.37 && t < 2.01 ? 'offensive' : supportPose(t, 0.33, 7.49)),
            x: (t) => 0.49 * arc(send(t)) - 0.38 * pull(t),
            y: 0,
            lean: (t) => -0.22 * pull(t),
          }),
          {
            kind: 'sprite',
            image: props.spool,
            x: 0.69,
            y: -1.55,
            width: 1.16,
            rotation: (t) => curve(t) * 8,
            opacity: windowed(0.45, 6.42),
          },
          {
            kind: 'sprite',
            image: props.fateCord,
            x: (t) => (0.71 + x(t)) / 2,
            y: (t) => (-1.64 + y(t)) / 2,
            width: (t) => 3.74 * curve(t),
            rotation: -0.656,
            depth: 0.04,
          },
          {
            kind: 'sprite',
            image: props.scroll,
            x,
            y,
            width: 1.48,
            rotation: (t) => send(t) * 6,
            opacity: windowed(0.31, 3.81),
            depth: 0.21,
          },
          {
            kind: 'sprite',
            image: props.book,
            x,
            y,
            width: 1.71,
            rotation: (t) => -back(t) * 6.27,
            opacity: windowed(3.83, 7.65),
            depth: 0.21,
          },
          effect(silkKnotSprite, { start: 2.95, duration: 1.68, x: 3.59, y: -3.86, width: 4.28 }),
          ...include(resonant, {
            kind: 'sprite',
            image: props.blossom,
            x: (t) => x(t) - 0.47,
            y: (t) => y(t) - 0.68,
            width: 0.87,
            rotation: (t) => back(t) * 3,
            opacity: windowed(4.01, 7.33),
            depth: 0.29,
          }),
        ];
      },
    },
    complete(outcomes.manual, 'Caught a reply on a red thread'),
  ],
};
