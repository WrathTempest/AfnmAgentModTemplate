import type { WorldScene } from '../../../../../types/worldScene';
import { writLeftOnTheOtherShelfArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { courier, encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A sword rider retrieves the severed writ',
  { roles: ['rider', 'scout'], equipment: 'rider' },
  writLeftOnTheOtherShelfArt,
);
const opening = [
  play.beat(2.4, { rider: act.walk(-0.17, 0.015), scout: act.walk(0.17, 0.015) }),
  play.beat(2.6, { rider: act.gather(-0.074, 0.024), scout: act.kneel(0.074, -0.024) }),
  play.beat(2.6, { rider: act.fly(-0.15, -0.14), scout: act.cast(0.074, -0.024) }),
];
const closing = [play.beat(2.4, { rider: act.walk(-0.17, 0.015), scout: act.walk(0.17, 0.015) })];

export const writLeftOnTheOtherShelfScene: WorldScene = {
  id: 'cultivation-writ-left-on-the-other-shelf',
  inputs: {
    gathering: { courier: true },
    site: play.site,
    participants: { rider: courier, scout: resident },
    features: {
      landmark: (feature) =>
        ['openSky'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.courier, callings.sword, callings.scribe], 2),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.3, { rider: act.hit(-0.15, 0.13), scout: act.guard(0.17, 0.015) }),
          play.beat(2.6, { rider: act.fly(0.16, -0.14), scout: act.pull(0.074, -0.024) }),
          play.beat(2.7, { rider: act.land(-0.15, -0.14), scout: act.cast(0.074, -0.024) }),
          play.beat(2.6, { rider: act.fly(-0.074, 0.024), scout: act.brace(0.074, -0.024) }),
          play.beat(2.7, { rider: act.land(-0.034, 0.009), scout: act.gather(0.035, -0.011) }),
          play.beat(2.5, { rider: act.handoff(-0.034, 0.009), scout: act.lift(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.3, { rider: act.guard(-0.15, -0.14), scout: act.hit(0.17, 0.015) }),
          play.beat(2.6, { rider: act.fly(0.16, -0.14), scout: act.cast(0.074, -0.024) }),
          play.beat(2.7, { rider: act.land(-0.15, -0.14), scout: act.pull(0.074, -0.024) }),
          play.beat(2.6, { rider: act.fly(-0.074, 0.024), scout: act.brace(0.074, -0.024) }),
          play.beat(2.7, { rider: act.land(-0.074, 0.024), scout: act.handoff(0.035, -0.011) }),
          play.beat(2.5, { rider: act.lift(-0.034, 0.009), scout: act.bow(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.3, { rider: act.hit(-0.17, 0.015), scout: act.fly(0.074, -0.024) }),
          play.beat(2.6, { rider: act.fly(0.16, -0.14), scout: act.guard(0.074, -0.024) }),
          play.beat(2.7, { rider: act.land(-0.15, -0.14), scout: act.cast(0.074, -0.024) }),
          play.beat(2.6, { rider: act.fly(-0.17, 0.015), scout: act.pull(0.074, -0.024) }),
          play.beat(2.7, { rider: act.land(-0.034, 0.009), scout: act.lift(0.035, -0.011) }),
          play.beat(2.5, { rider: act.handoff(-0.034, 0.009), scout: act.gather(0.074, -0.024) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A sword rider retrieves the severed writ'),
  ],
};
