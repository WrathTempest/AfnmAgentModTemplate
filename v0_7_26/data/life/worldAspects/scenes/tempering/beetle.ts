import type { WorldScene } from '../../../../../types/worldScene';
import { hollowbackBeetle } from '../../../../monsters/lifeFlourishing/hollowbackBeetle';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { petalsSprite } from '../../../../vfx/sprites/petals';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, ease, fadeOut, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const beetleScene: WorldScene = {
  id: 'tempering-beetle',
  inputs: traveller([callings.warden, callings.smith, callings.healer], signs.beast),
  steps: [
    {
      kind: 'animation',
      activity: 'Luring an iron beetle out of a gear',
      duration: 7.57,
      reach: 5.7,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.beast(person);
        const lure = smoothStep(0.55, 1.84);
        const pop = (t: number) => arc(ease(t, 2.14, 3.42));
        const away = smoothStep(3.4, 5.91);
        const pick = smoothStep(4.11, 6.55);
        return [
          actor({
            pose: (t) => (pop(t) > 0.46 ? 'hit' : supportPose(t, 0.31, 7.06)),
            x: (t) => 0.54 * arc(lure(t)) - 0.52 * pop(t) + 0.65 * arc(pick(t)),
            y: 0,
            lean: (t) => -0.18 * pop(t) + 0.23 * arc(pick(t)),
            crouch: (t) => 0.57 * arc(lure(t)),
          }),
          {
            kind: 'sprite',
            image: props.collar,
            x: 2.83,
            y: -0.86,
            width: 1.74,
            opacity: (t) => 1 - pick(t),
            depth: 0.25,
          },
          {
            kind: 'sprite',
            image: equipment.ore(person),
            x: (t) => 0.78 + 1.36 * lure(t),
            y: (t) => -1.49 + 0.92 * lure(t) - 1.12 * arc(lure(t)),
            width: 0.93,
            rotation: (t) => 3 * lure(t),
            opacity: fadeOut(2.69, 3.36),
            depth: 0.33,
          },
          {
            kind: 'figure',
            image: (t) =>
              pop(t) > 0.2
                ? (hollowbackBeetle.offensiveImage?.image ?? hollowbackBeetle.image)
                : hollowbackBeetle.image,
            x: (t) => 2.85 + 2.45 * away(t),
            y: 0.12,
            height: (t) => 1.42 + 0.33 * lure(t),
            opacity: fadeOut(5.19, 5.91),
            facing: (t) => (t < 3.39 ? 'backward' : 'forward'),
            lift: (t) => 1.93 * pop(t) + 0.27 * Math.abs(Math.sin(away(t) * 12.56)),
          },
          {
            kind: 'sprite',
            image: props.jade,
            x: (t) => 2.78 - 2.02 * pick(t),
            y: (t) => -0.72 - 0.88 * pick(t) - 1.11 * arc(pick(t)),
            width: 1.09,
            rotation: (t) => 5 * pick(t),
            opacity: windowed(2.51, 7.39),
            depth: 0.28,
          },
          effect(goldburstSprite, { start: 2.09, duration: 1.09, x: 2.84, y: -0.96, width: 3.43 }),
          ...include(
            resonant,
            effect(petalsSprite, { start: 3.52, duration: 1.78, x: 4.16, y: -1.47, width: 3.56 }),
          ),
        ];
      },
    },
    complete(outcomes.jade, 'Freed a beetle and recovered a jade bearing', 'tempering-bearing'),
  ],
};
