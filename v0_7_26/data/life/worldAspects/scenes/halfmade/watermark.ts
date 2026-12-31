import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import * as callings from '../shared/callings';
import { arc, ease, envelope, mix, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const watermarkScene: WorldScene = {
  id: 'halfmade-watermark',
  inputs: traveller(
    [callings.courier, callings.scribe, callings.seeker],
    signs.manual,
    clue('halfmade-watermark', signs.manual, (person) => person.tags.has('advanced')),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Reading a river chart against a flame',
      duration: 7.1,
      reach: 3.42,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.manual(person);
        const read = envelope(0.79, 2.17, 4.77, 5.89);
        const burn = smoothStep(2.11, 4.48);
        const take = smoothStep(4.91, 6.29);
        const x = (t: number) => 1.27 + 0.62 * read(t);
        return [
          actor({
            pose: (t) => supportPose(t, 0.4, 6.28),
            x: (t) => 0.23 * read(t),
            y: 0,
            lean: (t) => 0.21 * read(t) - 0.17 * arc(take(t)),
            crouch: (t) => 0.4 * read(t),
          }),
          { kind: 'shadow', x: 2.12, y: 0, width: 2.03, opacity: (t) => 0.41 * (1 - take(t)) },
          {
            kind: 'sprite',
            image: props.lantern,
            x: 2.12,
            y: -1.21,
            width: 1.34,
            opacity: (t) => 1 - take(t),
            depth: -0.21,
          },
          {
            kind: 'sprite',
            image: props.paper,
            x,
            y: (t) => -1.45 - 0.67 * read(t),
            width: 2.57,
            rotation: (t) => 0.24 * read(t),
            opacity: (t) => 1 - burn(t),
          },
          ...[-1, 0, 1].map((s): WorldSceneTrack => {
            return {
              kind: 'sprite',
              image: props.jadeScript,
              x: 1.91 + 0.55 * s,
              y: -2.01,
              width: 0.52,
              opacity: (t) =>
                ease(t, 1.64 + (s + 1) * 0.55, 2.56 + (s + 1) * 0.55) - ease(t, 3.99, 4.61),
              depth: 0.26,
            };
          }),
          effect(cinderHitSprite, {
            start: 3.34,
            duration: 1.49,
            x: 1.93,
            y: -1.49,
            width: 3.42,
            opacity: 0.76,
          }),
          {
            kind: 'sprite',
            image: props.manual,
            x: (t) => mix(1.91, 0.73, take(t)),
            y: (t) => -2.09 + 0.65 * take(t) - 0.76 * arc(take(t)),
            width: (t) => 1.69 * burn(t),
            rotation: (t) => -0.24 * take(t),
          },
          ...include(
            resonant,
            effect(inscriptionSprite, {
              start: 4.01,
              duration: 1.78,
              x: 1.93,
              y: -2.05,
              width: 3.87,
            }),
          ),
        ];
      },
    },
    complete(outcomes.manual, 'Recovered a hidden cultivation manual'),
  ],
};
