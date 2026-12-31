import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import { windSprite } from '../../../../vfx/sprites/wind';
import { finishSolo, solo } from '../shared/activities';
import { envelope } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';

export const artPearlLevitationScene: WorldScene = {
  id: 'art-pearl-levitation',
  inputs: solo('art-pearl-levitation', ['explore'], ['illusion', 'enlightenment', 'spectralAir']),
  steps: [
    {
      kind: 'animation',
      activity: 'Levitating beneath a pearl',
      duration: 8.2,
      reach: 2,
      tracks() {
        const focus = envelope(0.25, 0.98, 7.35, 7.87);
        const rise = envelope(1.62, 3.4, 5.29, 6.89);
        const lift = (t: number) => rise(t) * (2.18 + 0.23 * Math.sin(t * 3.3));
        const balance = envelope(0.89, 2.36, 6.15, 7.25);
        const x = (t: number) => 0.72 * (1 - balance(t)) + 0.72 * Math.sin(Math.PI * balance(t));
        return [
          actor({
            pose: (t) => (focus(t) > 0.01 ? 'support' : 'idle'),
            x: 0,
            y: 0,
            lift,
            crouch: (t) => focus(t) * 0.43,
          }),
          {
            kind: 'sprite',
            image: props.pearl,
            x,
            y: (t) => -lift(t) - 1.16 - balance(t) * 2.25,
            width: (t) => 1.1 * focus(t),
          },
          effect(supportCloudSprite, {
            start: 0.73,
            duration: 2.18,
            x: 0,
            y: -1.31,
            width: 4.32,
            opacity: 0.84,
            depth: -0.1,
          }),
          ...[2.12, 3.56, 5.03].flatMap((start): WorldSceneTrack[] => {
            return [
              effect(supportQiSprite, {
                start: start,
                duration: 1.95,
                x: 0,
                y: (t) => -1.37 - lift(t),
                width: 4.38,
                opacity: 0.86,
                depth: -0.1,
              }),
            ];
          }),
          effect(windSprite, {
            start: 5.86,
            duration: 1.49,
            x: 0,
            y: -0.39,
            width: 4.53,
            facing: 'backward',
          }),
        ];
      },
    },
    finishSolo('art-pearl-levitation', 'Rose into the air beneath a pearl'),
  ],
};
