import type { WorldScene } from '../../../../../types/worldScene';
import { stitchworkAncestorOnTheWrongPlateArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'Two halves of an ancestor seal summon the wrong master',
  { roles: ['scribe', 'sage', 'mirror'], equipment: 'scribe', summons: ['mirror'] },
  stitchworkAncestorOnTheWrongPlateArt,
);
const opening = [
  play.beat(2.85, {
    scribe: act.walk(-0.15, 0.018),
    sage: act.walk(0.16, 0.032),
    mirror: act.idle(0, 0),
  }),
  play.beat(2.55, {
    scribe: act.lift(-0.065, 0.007),
    sage: act.search(0.063, 0.025),
    mirror: act.idle(0, 0),
  }),
  play.beat(2.45, {
    scribe: act.kneel(-0.065, 0.007),
    sage: act.cast(0.063, 0.025),
    mirror: act.rise(0, 0),
  }),
];
const closing = [
  play.beat(2.6, {
    scribe: act.lift(-0.065, 0.007),
    sage: act.gather(0.063, 0.025),
    mirror: act.down(0, 0),
  }),
  play.beat(2.7, {
    scribe: act.handoff(-0.065, 0.007),
    sage: act.bow(0.063, 0.025),
    mirror: act.idle(0, 0),
  }),
  play.beat(2.95, {
    scribe: act.walk(-0.29, 0.05),
    sage: act.walk(0.29, 0.06),
    mirror: act.idle(0, 0),
  }),
];

export const stitchworkAncestorOnTheWrongPlateScene: WorldScene = {
  id: 'stitchwork-ancestor-on-the-wrong-plate',
  inputs: {
    site: play.site,
    participants: { scribe: resident, sage: resident },
    features: {
      landmark: (feature) =>
        ['slateShelf'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.scribe, callings.seeker], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(
            2.7,
            {
              scribe: act.hit(-0.15, 0.018),
              sage: act.brace(0.16, 0.032),
              mirror: act.strike(-0.065, 0.007),
            },
            { kind: 'slash', from: 'mirror', to: 'scribe' },
          ),
          play.beat(
            2.6,
            {
              scribe: act.yield(-0.15, 0.018),
              sage: act.strike(0.063, 0.025),
              mirror: act.hit(0, 0),
            },
            { kind: 'slash', from: 'sage', to: 'mirror' },
          ),
          play.beat(2.65, {
            scribe: act.pull(-0.065, 0.007),
            sage: act.gather(0.063, 0.025),
            mirror: act.run(0, 0),
          }),
          play.beat(2.55, {
            scribe: act.bow(-0.065, 0.007),
            sage: act.lift(0.063, 0.025),
            mirror: act.bow(0, 0),
          }),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(
            2.7,
            {
              scribe: act.brace(-0.15, 0.018),
              sage: act.hit(0.29, 0.06),
              mirror: act.strike(0.063, 0.025),
            },
            { kind: 'slash', from: 'mirror', to: 'sage' },
          ),
          play.beat(
            2.6,
            {
              scribe: act.cast(-0.065, 0.007),
              sage: act.guard(0.16, 0.032),
              mirror: act.hit(0, 0),
            },
            { kind: 'burst', from: 'scribe', to: 'mirror' },
          ),
          play.beat(2.65, {
            scribe: act.gather(-0.15, 0.018),
            sage: act.pull(0.063, 0.025),
            mirror: act.kneel(0, 0),
          }),
          play.beat(2.55, {
            scribe: act.kneel(-0.15, 0.018),
            sage: act.cast(0.063, 0.025),
            mirror: act.bow(0, 0),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, {
            scribe: act.hit(-0.29, 0.05),
            sage: act.cast(0.063, 0.025),
            mirror: act.leap(0, 0),
          }),
          play.beat(
            2.6,
            {
              scribe: act.guard(-0.15, 0.018),
              sage: act.hit(0.16, 0.032),
              mirror: act.strike(0.063, 0.025),
            },
            { kind: 'slash', from: 'mirror', to: 'sage' },
          ),
          play.beat(2.65, {
            scribe: act.cast(-0.065, 0.007),
            sage: act.kneel(0.063, 0.025),
            mirror: act.down(0, 0),
          }),
          play.beat(2.55, {
            scribe: act.bow(-0.15, 0.018),
            sage: act.handoff(0.063, 0.025),
            mirror: act.bow(0, 0),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('Two halves of an ancestor seal summon the wrong master'),
  ],
};
