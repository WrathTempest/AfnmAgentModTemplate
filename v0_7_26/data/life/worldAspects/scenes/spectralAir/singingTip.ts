import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import * as callings from '../shared/callings';
import { arc, beats, mix, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, gust, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const singingTipScene: WorldScene = {
  id: 'spectralAir-singing-tip',
  inputs: traveller(
    [callings.smith, callings.warden, callings.sword],
    signs.ore,
    clue('spectralAir-singing-tip', signs.ore, (person) => person.item === 'ruby'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Tuning a ruby arrowhead to the wind',
      duration: 6.93,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.ore(person);
        const fit = smoothStep(1.23, 2.41);
        const note = beats([2.51, 2.92, 3.66], [3.54, 4.11, 4.88]);
        const draw = smoothStep(4.48, 6.23);
        const vibration = (t: number) => 0.13 * note(t) * Math.sin(41 * t);
        const x = (t: number) => mix(1.62, 0.73, draw(t));
        return [
          actor({
            pose: (t) => (note(t) > 0.74 ? 'offensive' : supportPose(t, 0.26, 6.34)),
            x: (t) => 0.39 * arc(fit(t)),
            y: 0,
            lean: (t) => 0.16 * arc(fit(t)) - 0.17 * note(t),
            crouch: (t) => 0.32 * (fit(t) - draw(t)),
          }),
          { kind: 'shadow', x: 2.45, y: 0, width: 2.07, opacity: (t) => 0.39 * (1 - draw(t)) },
          {
            kind: 'sprite',
            image: props.fork,
            x: 2.45,
            y: -1.02,
            width: 1.86,
            rotation: vibration,
            opacity: (t) => 1 - draw(t),
            depth: -0.07,
          },
          {
            kind: 'sprite',
            image: props.arrow,
            x,
            y: (t) => -1.37 + vibration(t),
            width: 1.98,
            rotation: (t) => -2.36 - 0.62 * draw(t),
          },
          {
            kind: 'sprite',
            image: props.ruby,
            x: (t) => mix(0.67, 2.43, fit(t)) - 1.11 * draw(t),
            y: (t) => -1.39 - 1.27 * arc(fit(t)) + vibration(t) - 0.49 * draw(t),
            width: (t) => 1.06 - 0.33 * fit(t),
            rotation: 0.69,
          },
          ...[2.33, 3.45].flatMap((at): WorldSceneTrack[] => {
            return [
              effect(goldburstSprite, {
                start: at,
                duration: 0.89,
                x: 2.43,
                y: -1.37,
                width: 3.28,
              }),
              gust({
                phase: (t) => (t - at) / 1.37,
                x: 2.56,
                y: -1.41,
                facing: resonant ? 'backward' : 'forward',
                width: 3.36,
              }),
            ];
          }),
        ];
      },
    },
    complete(outcomes.arrow, 'Fitted a whistling arrowhead'),
  ],
};
