import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { stormburstSprite } from '../../../../vfx/sprites/stormburst';
import * as callings from '../shared/callings';
import { ease, envelope, peak, pulse } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, gust, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const crossingNotesScene: WorldScene = {
  id: 'spectralAir-crossing-notes',
  inputs: traveller([callings.seeker, callings.courier, callings.scribe], signs.mastery),
  steps: [
    {
      kind: 'animation',
      activity: 'Listening for a safe current',
      duration: 7.2,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.mastery(person);
        const listen = envelope(0.68, 1.46, 4.69, 5.83);
        const point = peak(4.74, 5.54, 6.51);
        return [
          actor({
            pose: (t) => (point(t) > 0.38 ? 'offensive' : listen(t) > 0.02 ? 'support' : 'idle'),
            x: (t) => 0.29 * point(t),
            y: 0,
            lean: (t) => -0.17 * listen(t) + 0.2 * point(t),
          }),
          ...[0, 1, 2].flatMap((i): WorldSceneTrack[] => {
            const start = 1.24 + i * 1.22;
            const ring = (t: number) => t - start;
            const strike = (t: number) => pulse(ring(t), 0, 0.34, 1.17);
            const swing = (t: number) => Math.sin(9 * ring(t)) * strike(t);
            const x = (t: number) => 0.93 + 0.9 * i + 0.34 * swing(t);
            const y = -1.21 - 1.14 * i;
            const appear = (t: number) =>
              ease(t, 0.25 + i * 0.26, 0.86 + i * 0.26) - ease(t, 5.47 + i * 0.27, 6.07 + i * 0.27);
            return [
              {
                kind: 'sprite',
                image: props.bell,
                x,
                y,
                width: (t) => 0.94 + 0.17 * strike(t),
                rotation: (t) => -0.58 * swing(t),
                opacity: appear,
              },
              gust({ phase: (t) => ring(t) / 1.38, x, y }),
              ...include(
                resonant,
                effect(goldburstSprite, { start: start + 0.21, duration: 0.82, x, y, width: 2.32 }),
              ),
            ];
          }),
          effect(stormburstSprite, { start: 4.93, duration: 1.65, x: 2.89, y: -4.73, width: 4.17 }),
        ];
      },
    },
    complete(
      outcomes.insight,
      'Found a rising current by the sound of three bells',
      'spectralAir-fan-surf',
    ),
  ],
};
