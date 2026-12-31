import type { WorldScene } from '../../../../../types/worldScene';
import { gravityPinchSprite } from '../../../../vfx/sprites/gravity-pinch';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import * as callings from '../shared/callings';
import { arc, ease, envelope, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, echo, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const nameInGlassScene: WorldScene = {
  id: 'ice-name-in-glass',
  inputs: traveller(
    [callings.seeker, callings.healer, callings.outlaw],
    signs.curse,
    clue('ice-name-in-glass', signs.curse, (person) => person.item === 'lantern'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Laying a frozen memory to rest',
      duration: 7.84,
      reach: 4.7,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.curse(person);
        const bow = peak(1.51, 2.85, 4.33);
        const free = smoothStep(3.52, 5.46);
        const rise = smoothStep(4.12, 7.43);
        const phantom = envelope(0.59, 1.87, 5.03, 7.08);
        return [
          actor({
            pose: (t) => supportPose(t, 0.42, 6.35),
            x: (t) => -0.22 * bow(t),
            y: 0,
            lean: (t) => 0.48 * bow(t) - 0.12 * arc(rise(t)),
            crouch: (t) => 0.53 * bow(t),
          }),
          {
            kind: 'sprite',
            image: props.mirror,
            x: 2.72,
            y: -1.51,
            width: 2.83,
            rotation: 0.23,
            opacity: (t) => 0.81 * (1 - free(t)),
            depth: -0.32,
          },
          echo({
            pose: (t) => (free(t) < 0.5 ? 'hit' : 'support'),
            x: 2.72,
            y: -0.11,
            opacity: (t) => phantom(t) * (resonant ? 0.87 : 0.62),
            facing: 'backward',
            lift: (t) => 2.74 * rise(t),
          }),
          {
            kind: 'sprite',
            image: props.mask,
            x: 2.69,
            y: (t) => -2.1 + 1.73 * free(t),
            width: 1.24,
            rotation: (t) => 1.69 * free(t),
            opacity: (t) => phantom(t) * (1 - ease(t, 5.74, 6.31)),
          },
          {
            kind: 'sprite',
            image: props.lantern,
            x: (t) => 0.74 + 1.9 * free(t),
            y: (t) => -1.53 - 0.31 * free(t) - 3.24 * rise(t),
            width: 1.27,
            rotation: -0.13,
            opacity: (t) => 1 - rise(t),
          },
          effect(gravityPinchSprite, {
            start: 3.19,
            duration: 1.44,
            x: 2.72,
            y: -1.74,
            width: 3.54,
          }),
          effect(petalsSprite, {
            start: 5.42,
            duration: 2.32,
            x: 2.68,
            y: (t) => -2.36 - 2.51 * rise(t),
            width: 5.01,
          }),
        ];
      },
    },
    complete(outcomes.purify, 'Freed a haunting from a sheet of ice'),
  ],
};
