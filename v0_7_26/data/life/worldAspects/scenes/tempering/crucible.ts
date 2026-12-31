import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, fadeOut, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const crucibleScene: WorldScene = {
  id: 'tempering-crucible',
  inputs: traveller(
    [callings.seeker, callings.sword, callings.warden],
    signs.pearl,
    clue('tempering-crucible', signs.pearl, (person) => person.tags.has('advanced')),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Forging a golden core under pressure',
      duration: 7.5,
      reach: 3.23,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.pearl(person);
        const shut = smoothStep(0.47, 2.2);
        const burst = smoothStep(3.78, 4.49);
        const rise = windowed(3.47, 7.08, 1.12);
        return [
          actor({
            pose: (t) => (burst(t) > 0.26 && t < 5.59 ? 'offensive' : supportPose(t, 0.3, 6.93)),
            x: 0,
            y: 0,
            lift: (t) => 2.11 * rise(t),
            crouch: (t) => 0.58 * (shut(t) - burst(t)),
          }),
          ...[0, 1, 2, 3, 4].map((i): WorldSceneTrack => {
            const a = (t: number) => i * 1.2566 - 0.31 + shut(t) * 1.89;
            const r = (t: number) => 2.53 - 1.47 * shut(t) + 1.83 * burst(t);
            return {
              kind: 'sprite',
              image: props.stone,
              x: (t) => r(t) * Math.cos(a(t)),
              y: (t) => -1.51 + r(t) * Math.sin(a(t)) * 0.54 - 1.24 * arc(burst(t)),
              width: 1.49,
              rotation: (t) => 2 * shut(t) + i * burst(t),
              opacity: windowed(0.13, 4.61, 0.56),
              depth: 0.17,
            };
          }),
          {
            kind: 'sprite',
            image: props.pearl,
            x: (t) => 0.81 * (1 - shut(t)),
            y: -1.37,
            width: (t) => 1.11 * (1 - shut(t)),
            depth: 0.22,
          },
          {
            kind: 'sprite',
            image: equipment.pill(person),
            x: 0,
            y: (t) => -1.49 - 2.1 * rise(t),
            width: (t) => 1.13 * shut(t),
            opacity: fadeOut(4.62, 5.48),
            depth: 0.25,
          },
          ...[1.84, 2.78, 3.61].map((beat): WorldSceneTrack => {
            return effect(goldburstSprite, {
              start: beat,
              duration: 0.93,
              x: 0,
              y: -1.47,
              width: beat < 3 ? 2.82 : 5.81,
            });
          }),
          effect(prismHitSprite, { start: 3.68, duration: 1.48, x: 0, y: -2.16, width: 5.49 }),
          effect(supportQiSprite, {
            start: 4.19,
            duration: 2.07,
            x: 0,
            y: -3.51,
            width: 4.85,
            depth: -0.18,
          }),
          ...include(
            resonant,
            effect(supportCloudSprite, {
              start: 5.47,
              duration: 1.86,
              x: 0,
              y: (t) => -1.47 - 2.1 * rise(t),
              width: 4.91,
            }),
          ),
        ];
      },
    },
    complete(outcomes.breakthrough, 'Broke through inside an iron shell'),
  ],
};
