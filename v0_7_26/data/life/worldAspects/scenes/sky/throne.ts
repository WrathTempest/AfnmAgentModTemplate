import type { WorldScene } from '../../../../../types/worldScene';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import * as callings from '../shared/callings';
import { arc, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, echo, effect, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const throneScene: WorldScene = {
  id: 'sky-throne',
  inputs: traveller(
    [callings.scribe, callings.courier, callings.seeker],
    signs.debt,
    clue('sky-throne', signs.debt, (person) => person.item === 'tally'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Presenting a tally to a sky guardian',
      duration: 8.7,
      reach: 3.7,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.debt(person);
        const bow = windowed(0.34, 7.89, 1.07);
        const rise = windowed(1.01, 7.17, 1.36);
        const give = smoothStep(2.02, 3.84);
        const back = smoothStep(4.6, 6.99);
        return [
          actor({
            pose: (t) => (bow(t) ? 'support' : 'idle'),
            x: (t) => 0.29 * arc(give(t)),
            y: 0,
            lean: (t) => 0.36 * bow(t),
            crouch: (t) => 0.57 * bow(t),
          }),
          {
            kind: 'sprite',
            image: props.jadeTexts,
            x: 2.59,
            y: -2.97,
            width: 3.45,
            opacity: (t) => rise(t) * 0.76,
            depth: -0.27,
          },
          echo({
            pose: 'support',
            x: 2.57,
            y: -0.2,
            opacity: (t) => 0.7 * rise(t),
            facing: 'backward',
            lift: (t) => 1.23 * rise(t),
          }),
          {
            kind: 'sprite',
            image: props.tally,
            x: (t) => 0.81 + 1.33 * give(t),
            y: (t) => -1.13 - 1.83 * give(t),
            width: 0.91,
            rotation: (t) => give(t) * 0.23,
            opacity: windowed(0.67, 4.21),
          },
          {
            kind: 'sprite',
            image: props.seal,
            x: (t) => 2.27 - 1.52 * back(t),
            y: (t) => -2.86 + 1.54 * back(t) - 1.51 * arc(back(t)),
            width: 1.28,
            rotation: (t) => back(t) * 8,
            opacity: windowed(4.32, 7.91),
            depth: 0.32,
          },
          effect(inscriptionSprite, {
            start: 3.34,
            duration: 1.87,
            x: 2.59,
            y: -4.61,
            width: 3.68,
          }),
          ...include(
            resonant,
            effect(formationSupportSprite, {
              start: 5.83,
              duration: 1.87,
              x: 0.81,
              y: -1.89,
              width: 4.87,
            }),
          ),
        ];
      },
    },
    complete(outcomes.seal, 'Earned the guardian’s seal'),
  ],
};
