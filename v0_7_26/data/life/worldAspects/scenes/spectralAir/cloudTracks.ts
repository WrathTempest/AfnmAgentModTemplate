import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { bloomsporeRoostmoth } from '../../../../monsters/pillarCreation/bloomsporeRoostmoth';
import { clawRakeSprite } from '../../../../vfx/sprites/claw-rake';
import { steelSprite } from '../../../../vfx/sprites/steel';
import * as callings from '../shared/callings';
import { arc, ease, envelope, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, gust } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const cloudTracksScene: WorldScene = {
  id: 'spectralAir-cloud-tracks',
  inputs: traveller(
    [callings.warden, callings.sword],
    signs.beast,
    clue('spectralAir-cloud-tracks', signs.beast, (person) => person.tags.has('pet')),
    (person) => person.state.nextScene !== 'spectralAir-cloud-tracks' || signs.tracking(person),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Following claw marks in the mist',
      duration: 7.13,
      reach: 4,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.beast(person);
        const step = envelope(0.45, 2.61, 5.77, 6.88);
        const rush = peak(3.92, 4.69, 5.82);
        const miss = peak(2.83, 3.39, 4.19);
        const x = (t: number) => 0.94 * step(t) + 0.86 * rush(t) - 0.74 * miss(t);
        const banish = smoothStep(4.67, 5.93);
        return [
          actor({
            pose: (t) =>
              rush(t) > 0.44
                ? 'offensive'
                : miss(t) > 0.42
                  ? 'hit'
                  : step(t) > 0.04
                    ? 'support'
                    : 'idle',
            x,
            y: 0,
            lift: (t) => 1.12 * miss(t),
            lean: (t) => 0.24 * rush(t) - 0.23 * miss(t),
            crouch: (t) => 0.37 * arc(step(t)),
          }),
          ...[0, 1, 2].flatMap((i): WorldSceneTrack[] => {
            const u = smoothStep(0.31 + i * 0.53, 1.88 + i * 0.53);
            return [
              {
                kind: 'sprite',
                image: props.smoke,
                x: 1.01 + i * 0.91,
                y: -0.51 - 0.65 * i,
                width: 2.12,
                opacity: (t) => 0.82 * arc(u(t)),
              },
              effect(clawRakeSprite, {
                start: 0.45 + i * 0.56,
                duration: 0.91,
                x: 1.11 + i * 0.82,
                y: -0.64 - 0.57 * i,
                width: 2.04,
              }),
            ];
          }),
          {
            kind: 'figure',
            image: (t) =>
              miss(t) > 0.4
                ? (bloomsporeRoostmoth.offensiveImage?.image ?? bloomsporeRoostmoth.image)
                : bloomsporeRoostmoth.image,
            x: (t) => 2.96 - 0.91 * miss(t) + 0.67 * banish(t),
            y: 0,
            height: 2.88,
            opacity: (t) => ease(t, 1.75, 2.96) - banish(t),
            facing: 'backward',
            lift: (t) => 1.31 - 0.95 * miss(t) + 1.67 * banish(t),
          },
          effect(clawRakeSprite, {
            start: 2.84,
            duration: 1.11,
            x: 1.05,
            y: -1.46,
            width: 4.26,
            facing: 'backward',
          }),
          {
            kind: 'sprite',
            image: props.arrow,
            x: (t) => x(t) + 0.71,
            y: -1.36,
            width: (t) => 1.85 * rush(t),
            rotation: -Math.PI,
          },
          effect(steelSprite, {
            start: 4.29,
            duration: 1.1,
            x: 2.5,
            y: -2.45,
            width: resonant ? 5.57 : 4.19,
          }),
          gust({ phase: (t) => (t - 4.83) / 1.76, x: 2.63, y: -3.13 }),
        ];
      },
    },
    complete(outcomes.hunt, 'Drove the nest raider out of its cloud'),
  ],
};
