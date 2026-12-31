import type { WorldScene } from '../../../../../types/worldScene';
import { westMasterlessBladeArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'The buried sword refuses a master',
  { roles: ['forgemaster', 'scout'], equipment: 'forgemaster' },
  westMasterlessBladeArt,
);
const opening = [
  play.beat(2.3, { forgemaster: act.walk(-0.15, 0.018), scout: act.walk(0.16, 0.032) }),
  play.beat(2.3, { forgemaster: act.kneel(-0.15, 0.018), scout: act.guard(0.16, 0.032) }),
  play.beat(2.6, { forgemaster: act.lift(-0.065, 0.007), scout: act.brace(0.16, 0.032) }),
  play.beat(2.5, { forgemaster: act.hit(-0.29, 0.05), scout: act.leap(0.16, 0.032) }),
];
const closing = [
  play.beat(
    2.6,
    { forgemaster: act.strike(-0.065, 0.007), scout: act.hit(0.16, 0.032) },
    { kind: 'slash', from: 'forgemaster', to: 'scout' },
  ),
  play.beat(2.6, { forgemaster: act.guard(-0.15, 0.018), scout: act.kneel(0.16, 0.032) }),
  play.beat(2.9, { forgemaster: act.pull(-0.15, 0.018), scout: act.bow(0.063, 0.025) }),
  play.beat(2.7, { forgemaster: act.gather(-0.065, 0.007), scout: act.lift(0.063, 0.025) }),
  play.beat(2.5, { forgemaster: act.bow(-0.15, 0.018), scout: act.handoff(0.16, 0.032) }),
];

export const westMasterlessBladeScene: WorldScene = {
  id: 'west-masterless-blade',
  inputs: {
    site: play.site,
    participants: { forgemaster: resident, scout: resident },
    location: (location) => ['temperingSeam'].some((tag) => location.tags.has(tag)),
    weight: encounterWeight([callings.smith, callings.sword], 1.35),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...opening,
          play.beat(
            2.7,
            { forgemaster: act.guard(-0.15, 0.018), scout: act.strike(0.063, 0.025) },
            { kind: 'slash', from: 'scout', to: 'forgemaster' },
          ),
          ...closing,
        ]),
      ],
      [
        play.alternative([
          ...opening,
          play.beat(
            2.7,
            { forgemaster: act.strike(-0.065, 0.007), scout: act.guard(0.16, 0.032) },
            { kind: 'slash', from: 'forgemaster', to: 'scout' },
          ),
          ...closing,
        ]),
      ],
      [
        play.finale([
          ...opening,
          play.beat(
            2.7,
            { forgemaster: act.guard(-0.15, 0.018), scout: act.strike(0.063, 0.025) },
            { kind: 'slash', from: 'scout', to: 'forgemaster' },
          ),
          ...closing,
        ]),
      ],
    ),
    rememberEncounter('The buried sword refuses a master'),
  ],
};
