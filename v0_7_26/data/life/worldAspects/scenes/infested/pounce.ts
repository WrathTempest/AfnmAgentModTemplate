import type { WorldScene } from '../../../../../types/worldScene';
import { latticefangStalker } from '../../../../monsters/lifeFlourishing/latticefangStalker';
import { qiBolt } from '../../../../vfx/materials/qi-bolt';
import { clawRakeSprite } from '../../../../vfx/sprites/claw-rake';
import { steelSprite } from '../../../../vfx/sprites/steel';
import { windSprite } from '../../../../vfx/sprites/wind';
import * as callings from '../shared/callings';
import { arc, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const pounceScene: WorldScene = {
  id: 'infested-pounce',
  inputs: traveller(
    [callings.warden, callings.sword],
    signs.blade,
    clue('infested-pounce', signs.blade, (p) => p.item === 'arrow'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Turning a stalker’s leap with a qi arrow',
      duration: 7.5,
      reach: 5.2,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.blade(person);
        const draw = windowed(0.86, 3.89);
        const dodge = windowed(2.08, 6.39, 0.89);
        const shoot = smoothStep(3.07, 3.68);
        const rush = smoothStep(1.88, 3.79);
        const fly = smoothStep(3.73, 6.23);
        const x = (t: number) => 4.71 - 3.52 * rush(t) + 3.81 * fly(t);
        return [
          actor({
            pose: (t) => (arc(shoot(t)) > 0.17 ? 'offensive' : supportPose(t, 0.56, 6.32)),
            x: (t) => -1.11 * dodge(t),
            y: 0,
            lift: (t) => 0.52 * arc(dodge(t)),
            lean: (t) => -0.22 * dodge(t) + 0.37 * arc(shoot(t)),
            crouch: (t) => 0.26 * draw(t),
          }),
          {
            kind: 'figure',
            image: (t) =>
              fly(t) > 0.25
                ? latticefangStalker.image
                : rush(t) > 0.99
                  ? (latticefangStalker.hitImage?.image ?? latticefangStalker.image)
                  : rush(t) > 0.21
                    ? (latticefangStalker.offensiveImage?.image ?? latticefangStalker.image)
                    : latticefangStalker.image,
            x,
            y: 0.16,
            height: 2.64,
            opacity: windowed(0.37, 6.42, 0.84),
            facing: (t) => ((fly(t) > 0.24 ? 1 : -1) > 0 ? 'forward' : 'backward'),
            lift: (t) => 1.17 * arc(rush(t)) + 0.94 * arc(fly(t)),
          },
          {
            kind: 'sprite',
            image: props.arrow,
            x: (t) => 0.91 - 1.11 * dodge(t) + 1.66 * shoot(t),
            y: -1.68,
            width: 2.37,
            rotation: -0.08,
            opacity: draw,
            depth: 0.24,
          },
          effect(qiBolt, { start: 3.03, duration: 0.81, x: 0.61, y: -1.64, width: 3.33 }),
          effect(resonant ? steelSprite : clawRakeSprite, {
            start: 3.54,
            duration: 1.31,
            x: 1.26,
            y: -1.58,
            width: 4.79,
          }),
          effect(windSprite, { start: 4.74, duration: 1.61, x: 3.81, y: -0.41, width: 3.66 }),
        ];
      },
    },
    complete(outcomes.hunt, 'Drove a stalker back to its den'),
  ],
};
