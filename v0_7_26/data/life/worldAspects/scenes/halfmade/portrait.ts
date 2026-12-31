import type { WorldScene } from '../../../../../types/worldScene';
import { clawRakeSprite } from '../../../../vfx/sprites/claw-rake';
import { gravityPinchSprite } from '../../../../vfx/sprites/gravity-pinch';
import { silkWardSprite } from '../../../../vfx/sprites/silk-ward';
import * as callings from '../shared/callings';
import { arc, envelope, mix, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, brush, echo, effect, include } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const portraitScene: WorldScene = {
  id: 'halfmade-portrait',
  inputs: traveller([callings.outlaw, callings.scribe, callings.seeker], signs.mastery),
  steps: [
    {
      kind: 'animation',
      activity: 'Posing for an enchanted brush',
      duration: 7.52,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.mastery(person);
        const pose = envelope(0.41, 1.16, 4.07, 4.67);
        const paint = smoothStep(1.07, 3.85);
        const reach = smoothStep(4.29, 5.38);
        const recoil = peak(4.23, 5.19, 6.82);
        const fold = smoothStep(5.72, 6.91);
        const strokeX = (t: number) => 2.54 + 0.54 * Math.sin(paint(t) * 7 * Math.PI);
        return [
          actor({
            pose: (t) => (recoil(t) > 0.45 ? 'hit' : pose(t) > 0.04 ? 'offensive' : 'idle'),
            x: (t) => -0.61 * recoil(t),
            y: 0,
            lean: (t) => 0.11 * pose(t) - 0.31 * recoil(t),
            crouch: (t) => 0.35 * recoil(t),
          }),
          { kind: 'shadow', x: 2.58, y: 0, width: 2.41, opacity: (t) => 0.41 * (1 - fold(t)) },
          {
            kind: 'sprite',
            image: props.paper,
            x: 2.58,
            y: -1.51,
            width: (t) => 3.27 * (1 - fold(t)),
            rotation: 1.54,
            depth: -0.26,
          },
          brush({
            x: strokeX,
            y: (t) => -2.66 + paint(t) * 2.14,
            rotation: (t) => 0.33 * Math.cos(t * 4),
            opacity: pose,
          }),
          echo({
            pose: (t) => (reach(t) > 0.12 ? 'offensive' : 'idle'),
            x: 2.58,
            y: -0.1,
            opacity: (t) => paint(t) * (1 - fold(t)) * 0.9,
            facing: 'backward',
          }),
          {
            kind: 'sprite',
            image: props.pearl,
            x: (t) => mix(0.07, 2.54, reach(t)),
            y: (t) => -1.46 - 0.88 * arc(reach(t)),
            width: (t) => 1.01 * arc(reach(t)),
          },
          effect(gravityPinchSprite, {
            start: 4.2,
            duration: 1.61,
            x: 0.31,
            y: -1.42,
            width: 3.53,
          }),
          effect(silkWardSprite, { start: 5.47, duration: 1.38, x: 2.49, y: -1.54, width: 3.68 }),
          ...include(
            resonant,
            effect(clawRakeSprite, {
              start: 4.61,
              duration: 1.23,
              x: 0.42,
              y: -1.3,
              width: 3.12,
              facing: 'backward',
            }),
          ),
        ];
      },
    },
    complete(outcomes.curse, 'Let a painted double steal a breath of qi', 'halfmade-blank-face'),
  ],
};
