import type { WorldScene } from '../../../../../types/worldScene';
import { breachedBeastVesselArt } from './illustrations';
import { act } from '../shared/actions';
import { performance } from '../shared/performance';
import * as callings from '../shared/callings';
import { courier, encounterWeight, oneOf, rememberEncounter, resident } from '../shared/encounters';

const play = performance(
  'Two beasts in a broken seal',
  {
    roles: ['forgemaster', 'invoker', 'beast', 'beastOther'],
    equipment: 'forgemaster',
    looks: { beastOther: 'beast' },
  },
  breachedBeastVesselArt,
);

export const breachedBeastVesselScene: WorldScene = {
  id: 'breached-beast-vessel',
  inputs: {
    gathering: { courier: true },
    participants: { forgemaster: courier, invoker: resident },
    weight: encounterWeight([callings.courier, callings.warden, callings.smith], 2),
  },
  steps: [
    ...oneOf(
      [
        play.opening([
          ...play.phrase(
            play.beat(2.1, {
              forgemaster: act.walk(-0.065, 0.032),
              invoker: act.walk(0.192, -0.012),
              beast: act.idle(0, 0),
              beastOther: act.idle(0, 0),
            }),
            play.beat(1.4, {
              forgemaster: act.kneel(0, 0),
              invoker: act.point(),
              beast: act.idle(),
              beastOther: act.idle(),
            }),
            play.beat(1.1, {
              forgemaster: act.hit(-0.148, 0.122),
              invoker: act.run(0.07, 0.015),
              beast: act.idle(),
              beastOther: act.idle(),
            }),
          ),
          ...play.phrase(
            play.beat(1.45, {
              forgemaster: act.guard(),
              invoker: act.cast(),
              beast: act.leap(-0.065, 0.032),
              beastOther: act.idle(),
            }),
            play.beat(
              1.35,
              {
                forgemaster: act.hit(-0.195, 0.035),
                invoker: act.brace(),
                beast: act.strike(-0.065, 0.032),
                beastOther: act.rise(0, 0),
              },
              { kind: 'slash', from: 'beast', to: 'forgemaster' },
            ),
            play.beat(1.75, {
              forgemaster: act.run(-0.065, 0.032),
              invoker: act.hit(0.192, -0.012),
              beast: act.run(-0.195, 0.035),
              beastOther: act.leap(0.07, 0.015),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.3,
              {
                forgemaster: act.strike(),
                invoker: act.guard(),
                beast: act.hit(-0.195, 0.035),
                beastOther: act.run(0.192, -0.012),
              },
              { kind: 'slash', from: 'forgemaster', to: 'beast' },
            ),
            play.beat(
              1.1,
              {
                forgemaster: act.guard(),
                invoker: act.hit(0.152, -0.121),
                beast: act.run(-0.065, 0.032),
                beastOther: act.strike(0.07, 0.015),
              },
              { kind: 'slash', from: 'beastOther', to: 'invoker' },
            ),
            play.beat(1.6, {
              forgemaster: act.run(0.07, 0.015),
              invoker: act.run(-0.151, -0.114),
              beast: act.circle(-0.148, 0.122),
              beastOther: act.run(0.152, -0.121),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.45,
              {
                forgemaster: act.cast(),
                invoker: act.strike(),
                beast: act.hit(-0.04, -0.051),
                beastOther: act.run(0, -0.19),
              },
              { kind: 'burst', from: 'forgemaster', to: 'beast' },
            ),
            play.beat(
              1.35,
              {
                forgemaster: act.guard(),
                invoker: act.guard(),
                beast: act.pull(0, 0),
                beastOther: act.strike(-0.065, 0.032),
              },
              { kind: 'slash', from: 'beastOther', to: 'invoker' },
            ),
            play.beat(
              1.5,
              {
                forgemaster: act.strike(),
                invoker: act.cast(),
                beast: act.down(0, 0),
                beastOther: act.hit(0.152, -0.121),
              },
              { kind: 'burst', from: 'invoker', to: 'beastOther' },
            ),
          ),
          ...play.phrase(
            play.beat(1.6, {
              forgemaster: act.guard(),
              invoker: act.pull(),
              beast: act.down(),
              beastOther: act.leap(-0.04, -0.051),
            }),
            play.beat(1.2, {
              forgemaster: act.gather(),
              invoker: act.cast(),
              beast: act.idle(),
              beastOther: act.down(0, 0),
            }),
            play.beat(1.7, {
              forgemaster: act.kneel(),
              invoker: act.handoff(),
              beast: act.idle(),
              beastOther: act.idle(),
            }),
          ),
          ...play.phrase(
            play.beat(1.7, {
              forgemaster: act.lift(),
              invoker: act.gather(),
              beast: act.idle(),
              beastOther: act.idle(),
            }),
            play.beat(1.75, {
              forgemaster: act.walk(-0.195, 0.035),
              invoker: act.walk(0.07, 0.015),
              beast: act.idle(),
              beastOther: act.idle(),
            }),
            play.beat(1.9, {
              forgemaster: act.walk(-0.32, -0.205),
              invoker: act.walk(0.39, 0.028),
              beast: act.idle(),
              beastOther: act.idle(),
            }),
          ),
        ]),
      ],
      [
        play.alternative([
          ...play.phrase(
            play.beat(2.1, {
              forgemaster: act.walk(-0.065, 0.032),
              invoker: act.walk(0.152, -0.121),
              beast: act.idle(0, 0),
              beastOther: act.idle(0, 0),
            }),
            play.beat(1.5, {
              forgemaster: act.gather(0, 0),
              invoker: act.beckon(),
              beast: act.idle(),
              beastOther: act.idle(),
            }),
            play.beat(1.2, {
              forgemaster: act.hit(-0.195, 0.035),
              invoker: act.run(0.07, 0.015),
              beast: act.idle(),
              beastOther: act.idle(),
            }),
          ),
          ...play.phrase(
            play.beat(1.55, {
              forgemaster: act.brace(),
              invoker: act.cast(),
              beast: act.leap(-0.065, 0.032),
              beastOther: act.idle(),
            }),
            play.beat(
              1.2,
              {
                forgemaster: act.strike(),
                invoker: act.guard(),
                beast: act.hit(-0.148, 0.122),
                beastOther: act.idle(),
              },
              { kind: 'slash', from: 'forgemaster', to: 'beast' },
            ),
            play.beat(1.6, {
              forgemaster: act.run(-0.195, 0.035),
              invoker: act.walk(-0.065, 0.032),
              beast: act.run(-0.195, 0.035),
              beastOther: act.idle(),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.4,
              {
                forgemaster: act.hit(-0.151, -0.114),
                invoker: act.cast(),
                beast: act.strike(-0.195, 0.035),
                beastOther: act.rise(0, 0),
              },
              { kind: 'slash', from: 'beast', to: 'forgemaster' },
            ),
            play.beat(1.45, {
              forgemaster: act.guard(),
              invoker: act.hit(0.07, 0.015),
              beast: act.run(-0.065, 0.032),
              beastOther: act.leap(0.07, 0.015),
            }),
            play.beat(
              1.4,
              {
                forgemaster: act.cast(),
                invoker: act.hit(0.192, -0.012),
                beast: act.hit(-0.04, -0.051),
                beastOther: act.strike(),
              },
              { kind: 'burst', from: 'forgemaster', to: 'beast' },
            ),
          ),
          ...play.phrase(
            play.beat(1.45, {
              forgemaster: act.pull(),
              invoker: act.cast(),
              beast: act.down(0, 0),
              beastOther: act.run(0.152, -0.121),
            }),
            play.beat(1.45, {
              forgemaster: act.run(0, -0.19),
              invoker: act.guard(),
              beast: act.idle(),
              beastOther: act.circle(-0.151, -0.114),
            }),
            play.beat(
              1.35,
              {
                forgemaster: act.strike(),
                invoker: act.hit(-0.065, 0.032),
                beast: act.idle(),
                beastOther: act.hit(0.07, 0.015),
              },
              { kind: 'slash', from: 'forgemaster', to: 'beastOther' },
            ),
          ),
          ...play.phrase(
            play.beat(1.5, {
              forgemaster: act.run(0.07, 0.015),
              invoker: act.cast(),
              beast: act.idle(),
              beastOther: act.leap(-0.04, -0.051),
            }),
            play.beat(1.25, {
              forgemaster: act.gather(),
              invoker: act.pull(),
              beast: act.idle(),
              beastOther: act.down(0, 0),
            }),
            play.beat(1.85, {
              forgemaster: act.kneel(),
              invoker: act.lift(),
              beast: act.idle(),
              beastOther: act.idle(),
            }),
          ),
          ...play.phrase(
            play.beat(1.75, {
              forgemaster: act.handoff(),
              invoker: act.gather(),
              beast: act.idle(),
              beastOther: act.idle(),
            }),
            play.beat(1.7, {
              forgemaster: act.bow(),
              invoker: act.walk(0.152, -0.121),
              beast: act.idle(),
              beastOther: act.idle(),
            }),
            play.beat(2, {
              forgemaster: act.walk(-0.4, 0.015),
              invoker: act.walk(0.3, -0.195),
              beast: act.idle(),
              beastOther: act.idle(),
            }),
          ),
        ]),
      ],
      [
        play.finale([
          ...play.phrase(
            play.beat(1.95, {
              forgemaster: act.walk(-0.065, 0.032),
              invoker: act.walk(0.07, 0.015),
              beast: act.idle(0, 0),
              beastOther: act.idle(0, 0),
            }),
            play.beat(1.55, {
              forgemaster: act.search(0, 0),
              invoker: act.lift(),
              beast: act.idle(),
              beastOther: act.idle(),
            }),
            play.beat(1.2, {
              forgemaster: act.hit(-0.195, 0.035),
              invoker: act.hit(0.192, -0.012),
              beast: act.idle(),
              beastOther: act.idle(),
            }),
          ),
          ...play.phrase(
            play.beat(1.35, {
              forgemaster: act.guard(),
              invoker: act.cast(),
              beast: act.leap(-0.148, 0.122),
              beastOther: act.leap(0.152, -0.121),
            }),
            play.beat(
              1.25,
              {
                forgemaster: act.hit(-0.195, 0.035),
                invoker: act.hit(0.192, -0.012),
                beast: act.strike(-0.065, 0.032),
                beastOther: act.run(0.07, 0.015),
              },
              { kind: 'slash', from: 'beast', to: 'forgemaster' },
            ),
            play.beat(1.75, {
              forgemaster: act.run(-0.151, -0.114),
              invoker: act.run(0.156, 0.123),
              beast: act.circle(-0.195, 0.035),
              beastOther: act.run(0.024, 0.19),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.4,
              {
                forgemaster: act.strike(),
                invoker: act.brace(),
                beast: act.hit(0, -0.19),
                beastOther: act.run(0.07, 0.015),
              },
              { kind: 'slash', from: 'forgemaster', to: 'beast' },
            ),
            play.beat(
              1.35,
              {
                forgemaster: act.cast(),
                invoker: act.hit(-0.148, 0.122),
                beast: act.run(-0.065, 0.032),
                beastOther: act.strike(0.07, 0.015),
              },
              { kind: 'slash', from: 'beastOther', to: 'invoker' },
            ),
            play.beat(1.6, {
              forgemaster: act.run(0.07, 0.015),
              invoker: act.run(-0.04, -0.051),
              beast: act.run(0.024, 0.19),
              beastOther: act.run(-0.065, 0.032),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.3,
              {
                forgemaster: act.guard(),
                invoker: act.cast(),
                beast: act.strike(0.07, 0.015),
                beastOther: act.hit(-0.04, -0.051),
              },
              { kind: 'burst', from: 'invoker', to: 'beastOther' },
            ),
            play.beat(
              1.45,
              {
                forgemaster: act.hit(0.192, -0.012),
                invoker: act.pull(-0.065, 0.032),
                beast: act.strike(),
                beastOther: act.down(0, 0),
              },
              { kind: 'slash', from: 'beast', to: 'forgemaster' },
            ),
            play.beat(1.65, {
              forgemaster: act.run(-0.065, 0.032),
              invoker: act.cast(),
              beast: act.hit(-0.151, -0.114),
              beastOther: act.down(),
            }),
          ),
          ...play.phrase(
            play.beat(
              1.35,
              {
                forgemaster: act.strike(),
                invoker: act.guard(),
                beast: act.hit(-0.04, -0.051),
                beastOther: act.idle(),
              },
              { kind: 'slash', from: 'forgemaster', to: 'beast' },
            ),
            play.beat(1.65, {
              forgemaster: act.brace(),
              invoker: act.pull(),
              beast: act.down(0, 0),
              beastOther: act.idle(),
            }),
            play.beat(1.7, {
              forgemaster: act.kneel(),
              invoker: act.gather(),
              beast: act.idle(),
              beastOther: act.idle(),
            }),
          ),
          ...play.phrase(
            play.beat(1.75, {
              forgemaster: act.handoff(),
              invoker: act.lift(),
              beast: act.idle(),
              beastOther: act.idle(),
            }),
            play.beat(1.6, {
              forgemaster: act.walk(-0.151, -0.114),
              invoker: act.walk(0.152, -0.121),
              beast: act.idle(),
              beastOther: act.idle(),
            }),
            play.beat(2, {
              forgemaster: act.walk(-0.4, 0.015),
              invoker: act.walk(0.39, 0.028),
              beast: act.idle(),
              beastOther: act.idle(),
            }),
          ),
        ]),
      ],
    ),
    rememberEncounter('Two beasts in a broken seal'),
  ],
};
