import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { lightningSprite } from '../../../../vfx/sprites/lightning';
import { stormburstSprite } from '../../../../vfx/sprites/stormburst';
import * as callings from '../shared/callings';
import { arc, beats, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const thunderInkScene: WorldScene = {
  id: 'everblack-thunder-ink',
  inputs: traveller([callings.scribe, callings.outlaw, callings.courier], signs.manual),
  steps: [
    {
      kind: 'animation',
      activity: 'Catching pillar lightning on a brush',
      duration: 7.58,
      reach: 3.9,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.manual(person);
        const raise = windowed(0.41, 4.07, 0.86);
        const jolt = beats([1.81, 2.13, 2.81], [2.96, 3.27, 3.83]);
        const write = windowed(3.42, 6.13, 0.68);
        const done = smoothStep(5.46, 6.42);
        const collect = smoothStep(6.23, 7.12);
        return [
          actor({
            pose: (t) => (jolt(t) > 0.34 ? 'hit' : supportPose(t, 0.3, 7.24)),
            x: (t) => 0.54 * write(t) - 0.45 * jolt(t),
            y: 0,
            lift: (t) => 0.34 * jolt(t),
            lean: (t) => 0.22 * write(t) - 0.24 * jolt(t),
            crouch: (t) => 0.52 * write(t),
          }),
          { kind: 'shadow', x: 2, y: 0, width: 2.68, opacity: (t) => 0.38 * (1 - collect(t)) },
          {
            kind: 'sprite',
            image: props.paper,
            x: 1.97,
            y: -0.41,
            width: 2.23,
            rotation: 0.13,
            opacity: (t) => 1 - done(t),
          },
          {
            kind: 'sprite',
            image: props.ruby,
            x: 2.52,
            y: -1.09,
            width: 1.06,
            opacity: (t) => 1 - write(t),
          },
          {
            kind: 'sprite',
            image: props.brush,
            x: (t) => 1.04 + 0.68 * raise(t) + write(t) * (0.94 + 0.36 * Math.sin(10 * t)),
            y: (t) => -1.53 - 1.61 * raise(t) + 0.41 * write(t),
            width: 1.63,
            rotation: (t) => -0.66 * raise(t) + 0.21 * write(t) * Math.cos(10 * t),
            opacity: (t) => 1 - done(t),
            depth: 0.28,
          },
          ...[1.46, 2.64].flatMap((beat): WorldSceneTrack[] => {
            return [
              effect(lightningSprite, {
                start: beat,
                duration: 0.93,
                x: 1.81,
                y: -4.85,
                width: 4.36,
              }),
              effect(goldburstSprite, {
                start: beat + 0.19,
                duration: 0.8,
                x: 1.81,
                y: -3.11,
                width: 2.73,
              }),
            ];
          }),
          effect(inscriptionSprite, {
            start: 4.27,
            duration: 1.71,
            x: 1.97,
            y: -1.02,
            width: 3.59,
          }),
          {
            kind: 'sprite',
            image: props.tally,
            x: (t) => 1.98 - 1.22 * collect(t),
            y: (t) => -0.66 - collect(t) - 1.23 * arc(collect(t)),
            width: (t) => 1.08 * done(t),
            rotation: (t) => 1.31 * (1 - collect(t)),
          },
          ...include(
            resonant,
            effect(stormburstSprite, {
              start: 5.84,
              duration: 1.47,
              x: 1.73,
              y: -1.74,
              width: 3.61,
            }),
          ),
        ];
      },
    },
    complete(outcomes.tally, 'Inscribed a thunder tally in ruby dust', 'everblack-thunder-gate'),
  ],
};
