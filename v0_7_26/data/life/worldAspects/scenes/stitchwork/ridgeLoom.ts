import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { silkKnotSprite } from '../../../../vfx/sprites/silk-knot';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import * as callings from '../shared/callings';
import { envelope, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, cord, effect } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const ridgeLoomScene: WorldScene = {
  id: 'stitchwork-ridge-loom',
  inputs: traveller([callings.scribe, callings.smith, callings.warden], signs.ward),
  steps: [
    {
      kind: 'animation',
      activity: 'Weaving two slate plates together',
      duration: 7.4,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.ward(person);
        const tension = smoothStep(1.23, 4.34);
        const cinch = smoothStep(4.38, 5.21);
        const pull = peak(4.24, 5.04, 6.4);
        const gap = (t: number) => 0.96 - 0.42 * cinch(t);
        const thread = envelope(0.53, 1.07, 5.41, 6.13);
        const sway = (t: number) => Math.sin(5 * Math.PI * tension(t));
        return [
          actor({
            pose: (t) => (pull(t) > 0.58 ? 'offensive' : thread(t) > 0 ? 'support' : 'idle'),
            x: (t) => -0.57 * pull(t),
            y: 0,
            lean: (t) => 0.14 * sway(t) - 0.25 * pull(t),
            crouch: (t) => 0.39 * thread(t),
          }),
          ...[-1, 1].flatMap((s): WorldSceneTrack[] => {
            const x = (t: number) => 2.18 + s * gap(t);
            return [
              { kind: 'shadow', x, y: 0, width: 1.87 },
              {
                kind: 'sprite',
                image: props.ledge,
                x,
                y: -0.75,
                width: 1.6,
                rotation: (t) => s * 0.24 * (1 - cinch(t)),
                depth: -0.08,
              },
            ];
          }),
          {
            kind: 'sprite',
            image: props.tornSeam,
            x: 2.18,
            y: -1.46,
            width: (t) => 0.64 * (1 - cinch(t)),
            depth: -0.03,
          },
          ...[0, 1, 2, 3].map((i): WorldSceneTrack => {
            const tie = smoothStep(1.25 + i * 0.68, 1.95 + i * 0.68);
            return cord({
              fromX: (t) => 2.18 - gap(t),
              fromY: -1.52 + i * 0.36,
              toX: (t) => 2.18 + gap(t),
              toY: -1.41 + i * 0.36,
              opacity: (t) => tie(t) * thread(t),
            });
          }),
          {
            kind: 'sprite',
            image: props.fateNeedle,
            x: (t) => 2.18 + gap(t) * sway(t),
            y: (t) => -1.81 + 1.27 * tension(t),
            width: 1.61,
            rotation: (t) => -0.5 + 0.53 * sway(t),
            opacity: thread,
          },
          effect(silkKnotSprite, { start: 4.43, duration: 1.63, x: 2.18, y: -1.11, width: 4.07 }),
          effect(supportCloudSprite, {
            start: 5.25,
            duration: 1.91,
            x: 2.18,
            y: -1.36,
            width: resonant ? 6.5 : 4.83,
          }),
        ];
      },
    },
    complete(outcomes.ward, 'Joined the plates with a silk ward', 'stitchwork-seam-cache'),
  ],
};
