import type { WorldScene } from '../../../../../types/worldScene';
import { gravityPinchSprite } from '../../../../vfx/sprites/gravity-pinch';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import * as callings from '../shared/callings';
import { arc, hold, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, echo, effect, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const mourningScene: WorldScene = {
  id: 'fate-mourning',
  inputs: traveller(
    [callings.healer, callings.seeker, callings.scribe],
    signs.grief,
    clue('fate-mourning', signs.grief, (person) => person.item === 'pearl'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Sending a pearl to the departed',
      duration: 8.9,
      reach: 3.7,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.grief(person);
        const bow = windowed(0.48, 7.67, 1.16);
        const offer = smoothStep(1.32, 3.45);
        const give = smoothStep(5.32, 7.57);
        const veil = windowed(0.42, 8.56, 1.16);
        return [
          actor({
            pose: (t) => (bow(t) ? 'support' : 'idle'),
            x: (t) => -0.31 * bow(t),
            y: 0,
            lean: (t) => 0.39 * bow(t),
            crouch: (t) => 0.6 * bow(t),
          }),
          {
            kind: 'sprite',
            image: props.sealGate,
            x: 2.53,
            y: -0.97,
            width: (t) => 2.47 * veil(t),
            rotation: (t) => t * 0.61,
            opacity: (t) => 0.77 * veil(t),
            depth: -0.3,
          },
          {
            kind: 'sprite',
            image: props.pearl,
            x: (t) => 0.79 + 1.74 * offer(t),
            y: (t) => -1.41 + 0.45 * offer(t) - 1.86 * arc(offer(t)),
            width: (t) => 1.01 * (1 - offer(t) * 0.52),
            opacity: windowed(0.63, 3.78),
          },
          effect(gravityPinchSprite, {
            start: 2.69,
            duration: 1.47,
            x: 2.53,
            y: -1.21,
            width: 4.31,
          }),
          echo({
            pose: 'support',
            x: 2.52,
            y: -0.24,
            opacity: (t) => hold(t, 3.19, 6.84, 1.1) * (resonant ? 0.79 : 0.46),
            facing: 'backward',
            lift: (t) => 0.42 + 0.17 * Math.sin(t * 3),
          }),
          {
            kind: 'sprite',
            image: props.jade,
            x: (t) => 2.43 - 1.68 * give(t),
            y: (t) => -2.18 + 0.9 * give(t) - 1.47 * arc(give(t)),
            width: 0.98,
            rotation: (t) => give(t) * 5,
            opacity: windowed(4.94, 8.34),
          },
          ...include(
            resonant,
            effect(petalsSprite, { start: 5.59, duration: 2.52, x: 2.41, y: -1.92, width: 4.64 }),
          ),
        ];
      },
    },
    complete(outcomes.jade, 'Received a jade token from beyond the chasm'),
  ],
};
