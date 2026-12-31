import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { inscriptionSprite } from '../../../../vfx/sprites/inscription';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, envelope, mix, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const edibleInkScene: WorldScene = {
  id: 'halfmade-edible-ink',
  inputs: traveller(
    [callings.healer, callings.scribe, callings.warden],
    signs.manual,
    clue('halfmade-edible-ink', signs.manual, (person) => person.item === 'dew'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Growing a lotus from a wet page',
      duration: 6.74,
      reach: 3.54,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.manual(person);
        const open = smoothStep(0.38, 1.24);
        const pour = smoothStep(1.36, 2.52);
        const sprout = smoothStep(2.51, 4.44);
        const pluck = smoothStep(4.71, 5.95);
        const reach = peak(4.18, 4.99, 5.83);
        const read = (t: number) => open(t) - pluck(t);
        return [
          actor({
            pose: (t) => supportPose(t, 0.34, 6.12),
            x: (t) => 0.49 * reach(t) - 0.24 * sprout(t) * (1 - pluck(t)),
            y: 0,
            lean: (t) => 0.22 * reach(t) - 0.16 * arc(sprout(t)),
            crouch: (t) => 0.33 * read(t),
          }),
          { kind: 'shadow', x: 1.83, y: 0, width: 2.76, opacity: (t) => 0.43 * read(t) },
          {
            kind: 'sprite',
            image: props.scroll,
            x: (t) => 0.72 + 1.11 * open(t),
            y: (t) => -1.46 + 0.49 * open(t),
            width: (t) => 1.88 * open(t),
            rotation: (t) => 1.61 * open(t),
            opacity: (t) => 1 - pluck(t),
            depth: -0.09,
          },
          {
            kind: 'sprite',
            image: props.dew,
            x: (t) => mix(0.73, 1.87, pour(t)),
            y: (t) => -1.48 - 1.62 * arc(pour(t)) + 0.51 * pour(t),
            width: 1.08,
            opacity: (t) => open(t) - pour(t),
          },
          ...[-1, 1].map((side): WorldSceneTrack => {
            const u = envelope(2.46, 3.67, 4.61, 5.29);
            return {
              kind: 'sprite',
              image: props.blossom,
              x: (t) => 1.84 + side * 0.68 * u(t),
              y: (t) => -0.92 - 0.52 * u(t),
              width: (t) => 0.96 * u(t),
              rotation: side * 0.68,
              depth: 0.02,
            };
          }),
          {
            kind: 'sprite',
            image: equipment.herb(person),
            x: (t) => 1.84 - 1.12 * pluck(t),
            y: (t) => -0.91 - 1.61 * sprout(t) + 1.1 * pluck(t) - 0.71 * arc(pluck(t)),
            width: (t) => sprout(t) * (1.72 - 0.62 * pluck(t)),
          },
          effect(petalsSprite, { start: 2.77, duration: 2.18, x: 1.77, y: -1.98, width: 4.91 }),
          ...include(
            resonant,
            effect(inscriptionSprite, {
              start: 1.48,
              duration: 1.72,
              x: 1.83,
              y: -1.17,
              width: 3.14,
            }),
          ),
        ];
      },
    },
    complete(outcomes.herb, 'Picked a medicinal lotus from the scroll'),
  ],
};
