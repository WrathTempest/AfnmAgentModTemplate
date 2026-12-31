import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { windSprite } from '../../../../vfx/sprites/wind';
import * as callings from '../shared/callings';
import { arc, mix, peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const needleScene: WorldScene = {
  id: 'unshaped-needle',
  inputs: traveller([callings.courier, callings.scribe, callings.seeker], signs.parcel),
  steps: [
    {
      kind: 'animation',
      activity: 'Finding the Soul Pillar by its pulse',
      duration: 7.6,
      reach: 3.7,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.parcel(person);
        const listen = windowed(0.35, 5.6, 0.92);
        const spin = smoothStep(1.1, 3.89);
        const strike = peak(3.9, 4.46, 5.1);
        const pluck = smoothStep(5.6, 6.85);
        return [
          actor({
            pose: (t) => (strike(t) > 0.52 ? 'offensive' : supportPose(t, 0.25, 7)),
            x: (t) => 0.5 * listen(t) + 0.46 * strike(t),
            y: 0,
            lean: (t) => 0.22 * listen(t),
            crouch: (t) => 0.69 * listen(t),
          }),
          {
            kind: 'sprite',
            image: props.disc,
            x: 1.78,
            y: -0.52,
            width: 2.14,
            rotation: 0.04,
            opacity: windowed(0.19, 6.32),
          },
          { kind: 'shadow', x: 1.78, y: 0, width: 2.2, opacity: (t) => 0.49 * listen(t) },
          {
            kind: 'sprite',
            image: props.needle,
            x: 1.78,
            y: -0.7,
            width: 1.83,
            rotation: (t) => -0.43 + Math.PI * 6 * spin(t) + 0.28 * Math.sin(16 * t) * arc(spin(t)),
            opacity: windowed(0.47, 4.84),
            depth: 0.23,
          },
          ...(resonant ? [0.95, 1.62, 2.3, 3, 3.71] : [1.12, 2.45, 3.71]).flatMap(
            (beat): WorldSceneTrack[] => {
              const wave = smoothStep(beat, beat + 1.17);
              return [
                {
                  kind: 'effect',
                  sheet: windSprite,
                  phase: wave,
                  x: 1.78,
                  y: -0.31,
                  width: (t) => 1.6 + 3.7 * wave(t),
                },
              ];
            },
          ),
          {
            kind: 'sprite',
            image: props.tally,
            x: (t) => mix(2.95, 0.65, pluck(t)),
            y: (t) => -1.35 + 0.79 * strike(t) - 0.33 * pluck(t),
            width: 1.13,
            rotation: (t) => 0.15 - 0.74 * pluck(t),
            opacity: windowed(3.85, 7.36),
          },
          effect(inscriptionSprite, { start: 4.29, duration: 1.76, x: 2.8, y: -1.13, width: 3.65 }),
        ];
      },
    },
    complete(outcomes.tally, 'Marked a pulse beneath the bare earth', 'unshaped-rubbing'),
  ],
};
