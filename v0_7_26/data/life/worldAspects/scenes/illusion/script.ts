import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { qiAttackSprite } from '../../../../vfx/sprites/qi-attack';
import * as callings from '../shared/callings';
import { arc, ease, hold, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, echo, effect, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const scriptScene: WorldScene = {
  id: 'illusion-script',
  inputs: traveller(
    [callings.scribe, callings.healer, callings.seeker],
    signs.manual,
    clue('illusion-script', signs.manual, (person) => person.item === 'book'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Reading a manual in reverse',
      duration: 8.9,
      reach: 3.9,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.manual(person);
        const read = windowed(0.29, 7.53, 1.09);
        const absorb = smoothStep(4.33, 6.72);
        const lift = windowed(5.11, 8.44, 1.24);
        return [
          actor({
            pose: (t) => (read(t) || lift(t) ? 'support' : 'idle'),
            x: 0,
            y: 0,
            lift: (t) => 1.65 * lift(t),
            lean: (t) => 0.19 * read(t) * (1 - absorb(t)),
            crouch: (t) => 0.45 * read(t),
          }),
          {
            kind: 'sprite',
            image: props.book,
            x: 0.86,
            y: -1.2,
            width: 1.69,
            rotation: 0.11,
            opacity: (t) => read(t) * (1 - absorb(t)),
          },
          {
            kind: 'sprite',
            image: props.mirror,
            x: 2.61,
            y: -1.61,
            width: 2.78,
            rotation: -0.18,
            opacity: read,
            depth: -0.2,
          },
          echo({
            pose: 'support',
            x: 2.59,
            y: -0.16,
            opacity: (t) => 0.47 * read(t),
            facing: 'forward',
            lift: (t) => 0.37 * lift(t),
          }),
          ...[0, 1, 2].map((i): WorldSceneTrack => {
            const u = (t: number) => ease(t - i * 0.45, 3.45, 5.97);
            return {
              kind: 'sprite',
              image: props.jadeScript,
              x: (t) => 2.56 - 0.59 * i - (2.56 - 0.59 * i) * u(t),
              y: (t) => -1.58 - 1.82 * arc(u(t)) - 1.56 * u(t),
              width: 0.74,
              rotation: (t) => -0.54 * u(t),
              opacity: (t) => hold(t - i * 0.45, 1.77, 6.21),
            };
          }),
          effect(inscriptionSprite, { start: 5.37, duration: 1.86, x: 0, y: -3.89, width: 4.14 }),
          ...include(
            resonant,
            effect(qiAttackSprite, { start: 6.59, duration: 1.41, x: 0, y: -2.89, width: 5.39 }),
          ),
        ];
      },
    },
    complete(outcomes.breakthrough, 'Learned a hidden verse from mirrored script'),
  ],
};
