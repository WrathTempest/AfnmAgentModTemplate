import type { WorldScene } from '../../../../../types/worldScene';
import { firelineSwordFerryArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { courier, encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A sword takes a passenger across the fireline',
  { roles: ['rider', 'porter'], equipment: 'porter' },
  firelineSwordFerryArt,
);
const opening = [
  play.beat(2.5, { rider: act.walk(-0.074, 0.024), porter: act.walk(0.16, -0.14) }),
  play.beat(2.5, { rider: act.lift(-0.074, 0.024), porter: act.kneel(0.074, -0.024) }),
];
const closing = [
  play.beat(2.5, { rider: act.kneel(-0.074, 0.024), porter: act.handoff(0.074, -0.024) }),
  play.beat(2.4, { rider: act.walk(-0.17, 0.015), porter: act.walk(0.16, -0.14) }),
];

export const firelineSwordFerryScene: WorldScene = {
  id: 'cultivation-fireline-sword-ferry',
  inputs: {
    gathering: { courier: true },
    site: play.site,
    participants: { porter: courier, rider: resident },
    features: {
      landmark: (feature) =>
        ['fireLake'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.courier, callings.sword], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.6, { rider: act.fly(-0.034, 0.009), porter: act.handoff(0.074, -0.024) }),
          play.beat(2, { rider: act.guard(-0.034, 0.009), porter: act.hit(0.17, 0.015) }),
          play.beat(2.5, { rider: act.fly(0.16, -0.14), porter: act.run(0.17, 0.015) }),
          play.beat(2.4, { rider: act.fly(0.21, -0.05), porter: act.leap(0.074, -0.024) }),
          play.beat(2.4, { rider: act.fly(0.17, 0.015), porter: act.guard(0.035, -0.011) }),
          play.beat(2.5, { rider: act.land(0.16, -0.14), porter: act.gather(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.6, { rider: act.fly(-0.034, 0.009), porter: act.guard(0.074, -0.024) }),
          play.beat(2, { rider: act.hit(-0.074, 0.024), porter: act.brace(0.074, -0.024) }),
          play.beat(2.5, { rider: act.land(-0.074, 0.024), porter: act.pull(0.074, -0.024) }),
          play.beat(2.4, { rider: act.fly(0.16, -0.14), porter: act.leap(0.035, -0.011) }),
          play.beat(2.4, { rider: act.fly(0.21, -0.05), porter: act.guard(0.074, -0.024) }),
          play.beat(2.5, { rider: act.land(0.17, 0.015), porter: act.gather(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.6, { rider: act.fly(-0.034, 0.009), porter: act.lift(0.074, -0.024) }),
          play.beat(2, { rider: act.brace(-0.034, 0.009), porter: act.hit(0.17, 0.015) }),
          play.beat(2.5, { rider: act.fly(0.16, -0.14), porter: act.pull(0.17, 0.015) }),
          play.beat(2.4, { rider: act.fly(0.21, -0.05), porter: act.leap(0.074, -0.024) }),
          play.beat(2.4, { rider: act.hit(0.21, -0.05), porter: act.brace(0.074, -0.024) }),
          play.beat(2.5, { rider: act.land(0.16, -0.14), porter: act.kneel(0.074, -0.024) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A sword takes a passenger across the fireline'),
  ],
};
