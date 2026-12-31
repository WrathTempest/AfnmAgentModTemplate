import type { AnimationType } from '../../../../../types/entityImage';
import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { frostSprite } from '../../../../vfx/sprites/frost';
import { qiAttackSprite } from '../../../../vfx/sprites/qi-attack';
import { finishSolo, solo } from '../shared/activities';
import { arc, ease, mix, peak, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const condenseFrostScene: WorldScene = {
  id: 'condense-frost',
  inputs: solo('condense-frost', ['explore', 'transport'], ['ice', 'enlightenment']),
  steps: [
    {
      kind: 'animation',
      activity: 'Collecting frost dew',
      duration: 6.7,
      reach: 4,
      tracks() {
        const freeze = smoothStep(0.61, 1.97);
        const gather = smoothStep(2.12, 3.5);
        const catchDew = smoothStep(4.16, 5.19);
        const reach = peak(4.26, 5.29, 6.48);
        const pose = (t: number): AnimationType =>
          t > 0.43 && t < 1.54 ? 'offensive' : supportPose(t, 1.4, 6.4);
        const carry = smoothStep(5.26, 6.39);
        return [
          actor({
            pose,
            x: (t) => 1.12 * reach(t),
            y: 0,
            lean: (t) => -0.13 * arc(freeze(t)) + 0.14 * reach(t),
            crouch: (t) => 0.34 * reach(t),
          }),
          { kind: 'shadow', x: 2.1, y: 0, width: 1.63, opacity: (t) => 0.5 * (1 - carry(t)) },
          {
            kind: 'sprite',
            image: props.jar,
            x: (t) => mix(2.1, 0.66, carry(t)),
            y: (t) => -0.84 - 0.5 * carry(t),
            width: 1.23,
            opacity: (t) => 1 - ease(t, 6.29, 6.66),
          },
          effect(frostSprite, {
            start: 0.62,
            duration: 1.87,
            x: 2.1,
            y: -1.96,
            width: 5.35,
            depth: -0.12,
          }),
          ...[0, 1, 2].flatMap((i): WorldSceneTrack[] => {
            const a = (t: number) => (i * 2 * Math.PI) / 3 + t * 2.63;
            const r = (t: number) => 1.36 * (1 - gather(t));
            return [
              {
                kind: 'sprite',
                image: props.iceShard,
                x: (t) => 2.1 + r(t) * Math.cos(a(t)),
                y: (t) => -1.1 - 2.25 * freeze(t) + r(t) * Math.sin(a(t)),
                width: 1.01,
                rotation: a,
                opacity: (t) => freeze(t) * (1 - gather(t)),
              },
            ];
          }),
          effect(qiAttackSprite, { start: 2.88, duration: 1.22, x: 2.1, y: -3.35, width: 4.25 }),
          {
            kind: 'sprite',
            image: props.dew,
            x: 2.1,
            y: (t) => -3.35 + 2.12 * catchDew(t),
            width: (t) => 1.26 - 0.79 * catchDew(t),
            rotation: (t) => 0.19 * Math.sin(t * 4),
            opacity: (t) => gather(t) * (1 - ease(t, 4.83, 5.13)),
          },
        ];
      },
    },
    finishSolo('condense-frost', 'Collected frost dew', (p) => {
      p.item = 'dew';
      p.state.itemSeed = p.seed;
    }),
  ],
};
