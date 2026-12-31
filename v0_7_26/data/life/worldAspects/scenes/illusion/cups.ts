import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { mirrorSprite } from '../../../../vfx/sprites/mirror';
import * as callings from '../shared/callings';
import { equipment } from '../shared/equipment';
import { arc, fadeOut, mix, peak, smoothStep, windowed } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, include, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { complete, traveller } from '../shared/traveller';

export const cupsScene: WorldScene = {
  id: 'illusion-cups',
  inputs: traveller([callings.outlaw, callings.healer, callings.seeker], signs.medicine),
  steps: [
    {
      kind: 'animation',
      activity: 'Following a pill under three cups',
      duration: 7.5,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.medicine(person);
        const cover = windowed(0.6, 5.69, 0.89);
        const turn = smoothStep(1.58, 4.38);
        const choose = peak(4.12, 5.1, 6.33);
        const keep = smoothStep(5.12, 6.71);
        return [
          actor({
            pose: (t) => (choose(t) > 0.64 ? 'offensive' : supportPose(t, 0.21, 6.91)),
            x: (t) => 0.59 * choose(t),
            y: 0,
            lean: (t) => 0.26 * choose(t),
            crouch: (t) => 0.48 * cover(t),
          }),
          ...[0, 1, 2].flatMap((i): WorldSceneTrack[] => {
            const angle = (t: number) => (i * 2 * Math.PI) / 3 + (turn(t) * Math.PI * 10) / 3;
            const x = (t: number) => 2.31 + 1.35 * Math.cos(angle(t));
            const z = (t: number) => 0.33 * Math.sin(angle(t));
            return [
              { kind: 'shadow', x, y: z, width: 1.22, opacity: (t) => 0.4 * cover(t) },
              {
                kind: 'sprite',
                image: props.cup,
                x,
                y: (t) => z(t) - 0.49 - (1 - cover(t)) * 1.81,
                width: 1.11,
                rotation: Math.PI,
                opacity: windowed(0.22, 6.02),
                depth: (t) => z(t) + 0.1,
              },
              i === 0
                ? {
                    kind: 'sprite',
                    image: equipment.pill(person),
                    x: (t) => mix(x(t), 0.68, keep(t)),
                    y: (t) => mix(z(t) - 0.28, -1.46, keep(t)) - 1.74 * arc(keep(t)),
                    width: 0.78,
                    rotation: keep,
                    opacity: fadeOut(6.65, 7.18),
                    depth: (t) => z(t) + 0.02,
                  }
                : effect(mirrorSprite, { start: 4.69, duration: 1.23, x, y: -1.23, width: 2.81 }),
            ];
          }),
          ...include(
            resonant,
            effect(goldburstSprite, {
              start: 1.24,
              duration: 1.07,
              x: 3.52,
              y: -0.58,
              width: 2.34,
            }),
          ),
        ];
      },
    },
    complete(outcomes.pill, 'Found the true pill among the decoys', 'illusion-wake'),
  ],
};
