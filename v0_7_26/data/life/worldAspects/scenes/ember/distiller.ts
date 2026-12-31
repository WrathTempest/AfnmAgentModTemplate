import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, envelope, fadeOut, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const distillerScene: WorldScene = {
  id: 'ember-distiller',
  inputs: traveller(
    [callings.healer, callings.smith],
    signs.medicine,
    clue('ember-distiller', signs.medicine, (person) => person.item === 'herb'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Distilling lotus sap over a vent',
      duration: 7.61,
      reach: 4.2,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.medicine(person);
        const add = smoothStep(0.43, 1.77);
        const boil = envelope(1.61, 3.43, 4.13, 5.25);
        const cool = smoothStep(3.14, 5.53);
        const pull = smoothStep(5.6, 6.87);
        return [
          actor({
            pose: (t) => (boil(t) > 0.94 ? 'offensive' : supportPose(t, 0.31, 7.09)),
            x: (t) => 0.32 * arc(add(t)) + 0.84 * arc(pull(t)),
            y: 0,
            lean: (t) => 0.22 * arc(add(t)) - 0.13 * boil(t),
            crouch: (t) => 0.45 * arc(pull(t)),
          }),
          { kind: 'shadow', x: 2.29, y: 0, width: 3.73, opacity: (t) => 0.43 * (1 - pull(t)) },
          {
            kind: 'sprite',
            image: equipment.cauldron(person),
            x: 1.72,
            y: -1.01,
            width: 1.96,
            rotation: (t) => boil(t) * 0.07 * Math.sin(29 * t),
            opacity: (t) => 1 - pull(t),
          },
          {
            kind: 'sprite',
            image: equipment.herb(person),
            x: (t) => 0.77 + 0.91 * add(t),
            y: (t) => -1.62 - 1.47 * arc(add(t)),
            width: 1.09,
            rotation: (t) => 2 * add(t),
            opacity: fadeOut(1.43, 1.81),
            depth: -0.1,
          },
          effect(cinderHitSprite, { start: 1.04, duration: 2.27, x: 1.72, y: -0.64, width: 2.92 }),
          {
            kind: 'sprite',
            image: props.lid,
            x: 2.29,
            y: (t) => -1.22 - 1.51 * boil(t),
            width: 1.78,
            rotation: 0.34,
            opacity: boil,
          },
          ...[0, 1, 2].map((i): WorldSceneTrack => {
            const u = smoothStep(2.75 + 0.56 * i, 4.02 + 0.56 * i);
            return {
              kind: 'sprite',
              image: props.dew,
              x: (t) => 2.48 + 0.81 * u(t),
              y: (t) => -2.86 + 1.78 * u(t) * u(t),
              width: 0.59,
              rotation: 1.22,
              opacity: (t) => arc(u(t)),
            };
          }),
          {
            kind: 'sprite',
            image: equipment.remedy(person),
            x: (t) => 3.32 - 2.57 * pull(t),
            y: (t) => -0.61 - 0.83 * pull(t) - 1.74 * arc(pull(t)),
            width: (t) => 0.88 + 0.32 * cool(t),
            rotation: (t) => 0.13 * (1 - pull(t)),
            opacity: fadeOut(7.11, 7.57),
          },
          ...include(
            resonant,
            effect(supportQiSprite, {
              start: 5.31,
              duration: 1.96,
              x: (t) => 3.32 - 2.57 * pull(t),
              y: (t) => -1.11 - 1.74 * arc(pull(t)),
              width: 3.43,
            }),
          ),
        ];
      },
    },
    complete(outcomes.medicine, 'Bottled a draught of fire lotus sap'),
  ],
};
