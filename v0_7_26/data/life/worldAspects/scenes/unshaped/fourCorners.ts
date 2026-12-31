import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import * as callings from '../shared/callings';
import { arc, peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const fourCornersScene: WorldScene = {
  id: 'unshaped-four-corners',
  inputs: traveller(
    [callings.scribe, callings.warden, callings.courier],
    signs.ore,
    clue('unshaped-four-corners', signs.ore, (p) => p.item === 'jade'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Setting the first boundary stones',
      duration: 8.6,
      reach: 3.9,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.ore(person);
        const turn = windowed(0.47, 6.49);
        const raise = windowed(3.59, 7.43);
        const stamp = peak(4.96, 5.71, 6.74);
        return [
          actor({
            pose: (t) => (stamp(t) > 0.55 ? 'offensive' : t < 0.3 || t > 7.83 ? 'idle' : 'support'),
            x: (t) => 0.36 * Math.sin(t * 3.77) * turn(t),
            y: 0,
            lift: (t) => raise(t) * 0.82,
            lean: (t) => 0.16 * stamp(t),
            facing: (t) => ((t > 1.73 && t < 4.56 ? -1 : 1) > 0 ? 'forward' : 'backward'),
            crouch: (t) => 0.47 * stamp(t),
          }),
          ...[1, 1, -1, -1].flatMap((dir, i): WorldSceneTrack[] => {
            const u = smoothStep(0.73 + i * 0.76, 1.64 + i * 0.76);
            const x = (t: number) => dir * (0.73 + 1.84 * u(t));
            const y = i % 2 ? 0.41 : -0.41;
            const alpha = windowed(0.56 + i * 0.76, 8.12);
            return [
              { kind: 'shadow', x, y, width: 1.29, opacity: (t) => 0.36 * alpha(t) },
              {
                kind: 'sprite',
                image: props.jade,
                x,
                y: (t) => y - 1.53 + 1.01 * u(t) - 1.21 * arc(u(t)),
                width: 1.26,
                rotation: (t) => (1 - u(t)) * 5.86,
                opacity: alpha,
                depth: y,
              },
              {
                kind: 'effect',
                sheet: inscriptionSprite,
                phase: (t) => (t - 1.48 - i * 0.76) / 1.25,
                x,
                y: y - 0.86,
                width: 2.38,
                facing: dir > 0 ? 'forward' : 'backward',
              },
            ];
          }),
          effect(supportCloudSprite, { start: 4.29, duration: 2.25, x: 0, y: -1.03, width: 6.15 }),
          effect(resonant ? formationSupportSprite : supportQiSprite, {
            start: 5.62,
            duration: 2.34,
            x: 0,
            y: -1.39,
            width: 6.89,
          }),
        ];
      },
    },
    complete(outcomes.ward, 'Anchored a jade ward in unshaped ground'),
  ],
};
