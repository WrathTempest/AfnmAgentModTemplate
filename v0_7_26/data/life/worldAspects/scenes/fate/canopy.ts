import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { silkWardSprite } from '../../../../vfx/sprites/silk-ward';
import * as callings from '../shared/callings';
import { peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const canopyScene: WorldScene = {
  id: 'fate-canopy',
  inputs: traveller(
    [callings.warden, callings.scribe, callings.courier],
    signs.ward,
    clue('fate-canopy', signs.ward, (person) => person.item === 'knot'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Sheltering under a silk ward',
      duration: 7.9,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.ward(person);
        const cast = peak(0.61, 1.36, 2.14);
        const ward = windowed(0.77, 7.42, 1.09);
        const brace = windowed(1.87, 5.91);
        const hit = peak(4.37, 4.62, 5.11);
        return [
          actor({
            pose: (t) => (cast(t) > 0.5 ? 'offensive' : ward(t) ? 'support' : 'idle'),
            x: (t) => -0.38 * hit(t),
            y: 0,
            lean: (t) => 0.18 * cast(t) - 0.29 * hit(t),
            crouch: (t) => 0.57 * brace(t),
          }),
          { kind: 'shadow', x: 0, y: 0, width: 4.24, opacity: (t) => 0.27 * ward(t) },
          {
            kind: 'sprite',
            image: props.fateWard,
            x: 0,
            y: (t) => -1.34 - ward(t),
            width: (t) => 4.82 * ward(t),
            rotation: (t) => 0.17 * hit(t),
            opacity: ward,
            depth: -0.16,
          },
          ...[0, 1, 2, 3].flatMap((i): WorldSceneTrack[] => {
            const start = 1.77 + i * 0.63;
            const fall = smoothStep(start, start + 0.91);
            const fly = smoothStep(start + 0.91, start + 1.76);
            const x = -1.43 + 0.95 * i;
            const dir = i < 2 ? -1 : 1;
            return [
              {
                kind: 'sprite',
                image: props.fateNeedle,
                x: (t) => x + dir * (1 - fall(t) + 1.62 * fly(t)),
                y: (t) => -6.75 + 3.29 * fall(t) - 1.36 * fly(t),
                width: 1.56,
                rotation: (t) => 1.61 + dir * 0.29 + fly(t) * 3,
                opacity: windowed(start, start + 1.75, 0.21),
              },
              effect(goldburstSprite, {
                start: start + 0.8,
                duration: 0.7,
                x,
                y: -3.54,
                width: 2.46,
              }),
            ];
          }),
          ...include(
            resonant,
            effect(silkWardSprite, { start: 4.22, duration: 2.46, x: 0, y: -2.1, width: 6.44 }),
          ),
        ];
      },
    },
    complete(outcomes.ward, 'Turned aside a shower of fate needles'),
  ],
};
