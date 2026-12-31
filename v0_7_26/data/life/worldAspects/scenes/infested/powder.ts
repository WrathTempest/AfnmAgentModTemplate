import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { bloomsporeRoostmoth } from '../../../../monsters/pillarCreation/bloomsporeRoostmoth';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const powderScene: WorldScene = {
  id: 'infested-powder',
  inputs: traveller([callings.healer, callings.warden, callings.scribe], signs.medicine),
  steps: [
    {
      kind: 'animation',
      activity: 'Catching venom from a roostmoth swarm',
      duration: 7.8,
      reach: 4.5,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.medicine(person);
        const fan = windowed(1.09, 5.33);
        const shake = (t: number) => fan(t) * Math.sin(t * 5);
        const fill = smoothStep(4.12, 5.77);
        return [
          actor({
            pose: (t) =>
              t < 0.39 || t > 7.31 ? 'idle' : shake(t) > 0.66 ? 'offensive' : 'support',
            x: (t) => 0.39 * shake(t),
            y: 0,
            lean: (t) => 0.24 * shake(t),
            crouch: (t) => 0.42 * fan(t),
          }),
          ...[0, 1, 2].flatMap((i): WorldSceneTrack[] => {
            const u = smoothStep(0.3 + i * 0.42, 5.16 + i * 0.33);
            return [
              {
                kind: 'figure',
                image: bloomsporeRoostmoth.image,
                x: (t) => 3.71 - (1.09 + 0.63 * i) * arc(u(t)),
                y: -0.26,
                height: 1.14 + 0.27 * i,
                opacity: windowed(0.31 + i * 0.36, 5.01 + 0.41 * i),
                facing: (t) => ((u(t) < 0.49 ? -1 : 1) > 0 ? 'forward' : 'backward'),
                lift: (t) => 1.8 + 0.98 * Math.sin(t * 2.45 + i * 2),
              },
            ];
          }),
          {
            kind: 'sprite',
            image: props.fan,
            x: (t) => 1.04 + 0.6 * shake(t),
            y: (t) => -1.43 + 0.36 * shake(t),
            width: 2.28,
            rotation: (t) => 0.9 * shake(t),
            opacity: fan,
            depth: 0.24,
          },
          {
            kind: 'sprite',
            image: equipment.vial(person),
            x: (t) => 2.53 - 1.84 * fill(t),
            y: (t) => -0.68 - 0.89 * fill(t),
            width: 1.33,
            opacity: windowed(0.31, 7.37),
          },
          ...[1.42, 2.65, 3.87].flatMap((beat): WorldSceneTrack[] => {
            return [
              effect(petalsSprite, { start: beat, duration: 1.58, x: 2.47, y: -1.7, width: 3.91 }),
            ];
          }),
          effect(resonant ? inscriptionSprite : supportQiSprite, {
            start: 4.58,
            duration: 1.86,
            x: 1.44,
            y: -1.57,
            width: 3.28,
          }),
        ];
      },
    },
    complete(outcomes.dew, 'Trapped venomous wing dust in a vial', 'infested-antidote'),
  ],
};
