import type { WorldScene } from '../../../../../types/worldScene';
import { lightningInTwoCupsArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'Splitting the pillar lightning',
  { roles: ['sage', 'scout'], equipment: 'sage' },
  lightningInTwoCupsArt,
);

export const lightningInTwoCupsScene: WorldScene = {
  id: 'cultivation-lightning-in-two-cups',
  inputs: {
    site: play.site,
    participants: { sage: resident, scout: resident },
    features: {
      landmark: (feature) =>
        ['goldPillar'].some((tag) => feature.tags.has(tag) || feature.cell.terrain === tag),
    },
    weight: encounterWeight([callings.healer, callings.seeker], 1),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          play.beat(2.2, { sage: act.walk(-0.17, 0.015), scout: act.walk(0.16, -0.14) }),
          play.beat(2.3, { sage: act.gather(-0.074, 0.024), scout: act.kneel(0.074, -0.024) }),
          play.beat(2, { sage: act.cast(-0.074, 0.024), scout: act.guard(0.074, -0.024) }),
          play.beat(1.6, { sage: act.point(-0.034, 0.009), scout: act.hit(0.17, 0.015) }),
          play.beat(1.8, { sage: act.guard(-0.074, 0.024), scout: act.cast(0.074, -0.024) }),
          play.beat(2.3, { sage: act.gather(-0.074, 0.024), scout: act.run(0.16, -0.14) }),
          play.beat(
            1.55,
            { sage: act.hit(-0.17, 0.015), scout: act.cast(0.16, -0.14) },
            { kind: 'burst', from: 'scout', to: 'sage' },
          ),
          play.beat(2.4, { sage: act.cast(-0.074, 0.024), scout: act.pull(0.16, -0.14) }),
          play.beat(2.3, { sage: act.walk(0.074, -0.024), scout: act.gather(0.16, -0.14) }),
          play.beat(2.3, { sage: act.lift(0.17, 0.015), scout: act.handoff(0.074, -0.024) }),
        ]),
      ],
      [
        play.alternative([
          play.beat(2.3, { sage: act.walk(-0.15, -0.14), scout: act.walk(0.17, 0.015) }),
          play.beat(2.3, { sage: act.gather(-0.074, 0.024), scout: act.kneel(0.074, -0.024) }),
          play.beat(1.8, { sage: act.cast(-0.074, 0.024), scout: act.guard(0.074, -0.024) }),
          play.beat(1.55, { sage: act.hit(-0.17, 0.015), scout: act.brace(0.074, -0.024) }),
          play.beat(2, { sage: act.search(-0.074, 0.024), scout: act.cast(0.074, -0.024) }),
          play.beat(2.1, { sage: act.walk(-0.15, -0.14), scout: act.gather(0.16, -0.14) }),
          play.beat(
            1.55,
            { sage: act.cast(-0.15, -0.14), scout: act.hit(0.16, -0.14) },
            { kind: 'burst', from: 'sage', to: 'scout' },
          ),
          play.beat(2.4, { sage: act.kneel(-0.074, 0.024), scout: act.pull(0.16, -0.14) }),
          play.beat(2.4, { sage: act.lift(-0.074, 0.024), scout: act.gather(0.16, -0.14) }),
          play.beat(2.2, { sage: act.walk(-0.17, 0.015), scout: act.handoff(0.074, -0.024) }),
        ]),
      ],
      [
        play.finale([
          play.beat(2.4, { sage: act.walk(-0.17, 0.015), scout: act.walk(0.16, -0.14) }),
          play.beat(2.2, { sage: act.kneel(-0.074, 0.024), scout: act.gather(0.074, -0.024) }),
          play.beat(2, { sage: act.cast(-0.074, 0.024), scout: act.lift(0.074, -0.024) }),
          play.beat(1.6, { sage: act.brace(-0.074, 0.024), scout: act.hit(0.17, 0.015) }),
          play.beat(2, { sage: act.cast(-0.034, 0.009), scout: act.gather(0.16, -0.14) }),
          play.beat(2.3, { sage: act.kneel(-0.074, 0.024), scout: act.pull(0.16, -0.14) }),
          play.beat(
            1.55,
            { sage: act.guard(-0.074, 0.024), scout: act.cast(0.16, -0.14) },
            { kind: 'burst', from: 'scout', to: 'sage' },
          ),
          play.beat(2.3, { sage: act.pull(-0.074, 0.024), scout: act.gather(0.16, -0.14) }),
          play.beat(2.4, { sage: act.handoff(0.074, -0.024), scout: act.handoff(0.16, -0.14) }),
          play.beat(2.2, { sage: act.lift(-0.17, 0.015), scout: act.walk(0.17, 0.015) }),
        ]),
      ],
    ),
    rememberEncounter('Splitting the pillar lightning'),
  ],
};
