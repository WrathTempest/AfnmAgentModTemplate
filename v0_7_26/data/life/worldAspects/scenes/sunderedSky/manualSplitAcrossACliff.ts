import type { WorldScene } from '../../../../../types/worldScene';
import { manualSplitAcrossACliffArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A broken cliff still holds both halves of a manual',
  { roles: ['calligrapher', 'rider'], equipment: 'calligrapher' },
  manualSplitAcrossACliffArt,
);
const opening = [
  play.beat(2.5, { calligrapher: act.walk(-0.17, 0.015), rider: act.walk(0.17, 0.015) }),
  play.beat(2.6, { calligrapher: act.gather(-0.074, 0.024), rider: act.kneel(0.074, -0.024) }),
  play.beat(2.5, { calligrapher: act.cast(-0.074, 0.024), rider: act.fly(0.17, 0.015) }),
];
const closing = [
  play.beat(2.4, { calligrapher: act.walk(-0.17, 0.015), rider: act.walk(0.17, 0.015) }),
];

export const manualSplitAcrossACliffScene: WorldScene = {
  id: 'cultivation-manual-split-across-a-cliff',
  inputs: {
    site: play.site,
    participants: { calligrapher: resident, rider: resident },
    features: {
      landmark: (feature) =>
        ['openSky'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.scribe, callings.seeker], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(2.1, { calligrapher: act.hit(-0.17, 0.015), rider: act.guard(0.17, 0.015) }),
          play.beat(2.5, { calligrapher: act.cast(-0.074, 0.024), rider: act.fly(0.16, -0.14) }),
          play.beat(2.7, { calligrapher: act.guard(-0.034, 0.009), rider: act.fly(-0.15, -0.14) }),
          play.beat(2.5, { calligrapher: act.gather(-0.074, 0.024), rider: act.land(0.17, 0.015) }),
          play.beat(2.6, {
            calligrapher: act.lift(-0.034, 0.009),
            rider: act.handoff(0.074, -0.024),
          }),
          play.beat(2.5, {
            calligrapher: act.handoff(-0.034, 0.009),
            rider: act.lift(0.074, -0.024),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(2.1, { calligrapher: act.brace(-0.074, 0.024), rider: act.hit(0.17, 0.015) }),
          play.beat(2.5, { calligrapher: act.cast(-0.074, 0.024), rider: act.fly(-0.15, -0.14) }),
          play.beat(2.7, { calligrapher: act.kneel(-0.034, 0.009), rider: act.fly(0.16, -0.14) }),
          play.beat(2.5, { calligrapher: act.lift(-0.074, 0.024), rider: act.land(0.074, -0.024) }),
          play.beat(2.6, {
            calligrapher: act.lift(-0.034, 0.009),
            rider: act.handoff(0.074, -0.024),
          }),
          play.beat(2.5, { calligrapher: act.lift(-0.034, 0.009), rider: act.bow(0.074, -0.024) }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.1, { calligrapher: act.hit(-0.15, 0.13), rider: act.cast(0.074, -0.024) }),
          play.beat(2.5, { calligrapher: act.run(-0.074, 0.024), rider: act.fly(0.16, -0.14) }),
          play.beat(2.7, { calligrapher: act.pull(-0.034, 0.009), rider: act.fly(-0.15, -0.14) }),
          play.beat(2.5, { calligrapher: act.gather(-0.074, 0.024), rider: act.land(0.17, 0.015) }),
          play.beat(2.6, {
            calligrapher: act.lift(-0.034, 0.009),
            rider: act.handoff(0.074, -0.024),
          }),
          play.beat(2.5, { calligrapher: act.bow(-0.034, 0.009), rider: act.lift(0.074, -0.024) }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A broken cliff still holds both halves of a manual'),
  ],
};
