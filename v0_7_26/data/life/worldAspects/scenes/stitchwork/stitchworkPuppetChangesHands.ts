import type { WorldScene } from '../../../../../types/worldScene';
import { stitchworkPuppetChangesHandsArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'A loose puppet thread catches the wrong cultivator',
  {
    roles: ['weaver', 'forgemaster', 'mirror'],
    equipment: 'weaver',
    echoes: { mirror: ({ alternative }) => (alternative ? 'weaver' : 'forgemaster') },
  },
  stitchworkPuppetChangesHandsArt,
);
const opening = [
  play.beat(2.85, {
    weaver: act.walk(-0.15, 0.018),
    forgemaster: act.walk(0.16, 0.032),
    mirror: act.idle(0, 0),
  }),
  play.beat(2.55, {
    weaver: act.lift(-0.065, 0.007),
    forgemaster: act.search(0.16, 0.032),
    mirror: act.idle(0, 0),
  }),
  play.beat(2.45, {
    weaver: act.cast(-0.065, 0.007),
    forgemaster: act.guard(0.063, 0.025),
    mirror: act.rise(0, 0),
  }),
];
const closing = [
  play.beat(2.6, {
    weaver: act.kneel(-0.065, 0.007),
    forgemaster: act.cast(0.063, 0.025),
    mirror: act.idle(0, 0),
  }),
  play.beat(2.7, {
    weaver: act.gather(-0.15, 0.018),
    forgemaster: act.lift(0.16, 0.032),
    mirror: act.idle(0, 0),
  }),
  play.beat(2.95, {
    weaver: act.walk(-0.29, 0.05),
    forgemaster: act.walk(0.29, 0.06),
    mirror: act.idle(0, 0),
  }),
];

export const stitchworkPuppetChangesHandsScene: WorldScene = {
  id: 'stitchwork-puppet-changes-hands',
  inputs: {
    site: play.site,
    participants: { weaver: resident, forgemaster: resident },
    features: {
      landmark: (feature) =>
        ['slateShelf'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.smith, callings.scribe], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(
            2.7,
            {
              weaver: act.point(-0.15, 0.018),
              forgemaster: act.hit(0.29, 0.06),
              mirror: act.strike(0.063, 0.025),
            },
            { kind: 'slash', from: 'mirror', to: 'forgemaster' },
          ),
          play.beat(2.6, {
            weaver: act.pull(-0.15, 0.018),
            forgemaster: act.guard(0.063, 0.025),
            mirror: act.hit(0, 0),
          }),
          play.beat(2.65, {
            weaver: act.hit(-0.29, 0.05),
            forgemaster: act.cast(0.063, 0.025),
            mirror: act.bow(0, 0),
          }),
          play.beat(2.55, {
            weaver: act.lift(-0.065, 0.007),
            forgemaster: act.handoff(0.063, 0.025),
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
              weaver: act.hit(-0.15, 0.018),
              forgemaster: act.brace(0.16, 0.032),
              mirror: act.strike(-0.065, 0.007),
            },
            { kind: 'slash', from: 'mirror', to: 'weaver' },
          ),
          play.beat(
            2.6,
            {
              weaver: act.brace(-0.15, 0.018),
              forgemaster: act.strike(0.063, 0.025),
              mirror: act.hit(0, 0),
            },
            { kind: 'slash', from: 'forgemaster', to: 'mirror' },
          ),
          play.beat(2.65, {
            weaver: act.pull(-0.065, 0.007),
            forgemaster: act.guard(0.16, 0.032),
            mirror: act.leap(0.063, 0.025),
          }),
          play.beat(2.55, {
            weaver: act.guard(-0.15, 0.018),
            forgemaster: act.gather(0.063, 0.025),
            mirror: act.down(0, 0),
          }),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(2.7, {
            weaver: act.cast(-0.065, 0.007),
            forgemaster: act.hit(0.16, 0.032),
            mirror: act.leap(0.29, 0.06),
          }),
          play.beat(
            2.6,
            {
              weaver: act.hit(-0.15, 0.018),
              forgemaster: act.pull(0.063, 0.025),
              mirror: act.strike(-0.065, 0.007),
            },
            { kind: 'slash', from: 'mirror', to: 'weaver' },
          ),
          play.beat(2.65, {
            weaver: act.cast(-0.065, 0.007),
            forgemaster: act.pull(0.063, 0.025),
            mirror: act.kneel(0, 0),
          }),
          play.beat(2.55, {
            weaver: act.pull(-0.15, 0.018),
            forgemaster: act.lift(0.063, 0.025),
            mirror: act.yield(0, 0),
          }),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('A loose puppet thread catches the wrong cultivator'),
  ],
};
