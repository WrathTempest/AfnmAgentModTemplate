import type { WorldScene } from '../../../../../types/worldScene';
import { gravityPinchSprite } from '../../../../vfx/sprites/gravity-pinch';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, ease, hold, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, echo, effect, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const wakeScene: WorldScene = {
  id: 'illusion-wake',
  inputs: traveller(
    [callings.healer, callings.scribe, callings.seeker],
    signs.curse,
    clue('illusion-wake', signs.curse, (person) => person.item === 'pill'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Waking a sleeping reflection',
      duration: 8.4,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.curse(person);
        const reach = windowed(0.46, 5.33, 1.38);
        const give = smoothStep(1.79, 3.13);
        const rise = smoothStep(3.54, 5.84);
        const cover = (t: number) => 1 - ease(t, 3.1, 4.49);
        return [
          actor({
            pose: (t) => (reach(t) ? 'support' : 'idle'),
            x: (t) => 0.84 * reach(t),
            y: 0,
            lean: (t) => 0.26 * arc(give(t)),
            crouch: (t) => 0.47 * arc(give(t)),
          }),
          {
            kind: 'sprite',
            image: props.mirror,
            x: 2.88,
            y: -1.58,
            width: 3.07,
            rotation: (t) => 0.18 * Math.sin(t),
            opacity: windowed(0.12, 7.91),
            depth: -0.3,
          },
          echo({
            pose: (t) => (rise(t) < 0.46 ? 'hit' : 'support'),
            x: 2.83,
            y: -0.09,
            opacity: (t) => 0.72 * hold(t, 0.67, 7.08),
            facing: 'backward',
            lift: (t) => 0.91 * rise(t),
          }),
          {
            kind: 'sprite',
            image: props.mask,
            x: 2.77,
            y: -2.1,
            width: 1.33,
            rotation: (t) => 4 * (1 - cover(t)),
            opacity: (t) => cover(t) * hold(t, 0.81, 4.71),
          },
          {
            kind: 'sprite',
            image: equipment.pill(person),
            x: (t) => 0.78 + 1.77 * give(t),
            y: (t) => -1.37 - 0.73 * give(t) - 0.53 * arc(give(t)),
            width: 0.71,
            opacity: windowed(0.89, 3.52),
            depth: 0.28,
          },
          effect(gravityPinchSprite, {
            start: 2.89,
            duration: 1.5,
            x: 2.86,
            y: -1.81,
            width: 4.42,
          }),
          effect(supportQiSprite, { start: 4.07, duration: 2.36, x: 2.83, y: -1.64, width: 4.53 }),
          ...include(
            resonant,
            effect(petalsSprite, { start: 5.48, duration: 2.17, x: 1.61, y: -2.54, width: 5.81 }),
          ),
        ];
      },
    },
    complete(outcomes.purify, 'Dissolved a nightmare with a waking pill'),
  ],
};
