import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { latticefangStalker } from '../../../../monsters/lifeFlourishing/latticefangStalker';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { lightningSprite } from '../../../../vfx/sprites/lightning';
import * as callings from '../shared/callings';
import { arc, ease, fadeOut, peak, smoothStep } from '../shared/motion';
import * as outcomes from '../shared/outcomes';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';
import * as signs from '../shared/signs';
import { clue, complete, traveller } from '../shared/traveller';

export const thunderGateScene: WorldScene = {
  id: 'everblack-thunder-gate',
  inputs: traveller(
    [callings.scribe, callings.courier, callings.warden],
    signs.ward,
    clue('everblack-thunder-gate', signs.ward, (person) => person.item === 'tally'),
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Sealing a gap between conducting stones',
      duration: 7.37,
      reach: 4.68,
      tracks({ participants: { traveller: person } }) {
        const resonant = signs.ward(person);
        const open = smoothStep(0.41, 1.93);
        const charge = peak(1.89, 3.02, 4.41);
        const throwSeal = smoothStep(2.91, 3.65);
        const close = smoothStep(3.59, 5.34);
        const brace = peak(2.76, 3.55, 4.61);
        return [
          actor({
            pose: (t) => (brace(t) > 0.31 ? 'offensive' : supportPose(t, 0.39, 6.3)),
            x: (t) => 0.57 * brace(t) - 0.41 * charge(t),
            y: 0,
            lean: (t) => 0.21 * brace(t),
            crouch: (t) => 0.45 * brace(t),
          }),
          ...[-1, 1].flatMap((d): WorldSceneTrack[] => {
            const x = (t: number) => 2.69 + d * (0.52 + 0.87 * (open(t) - close(t)));
            return [
              {
                kind: 'sprite',
                image: props.stone,
                x,
                y: -1.09,
                width: 1.62,
                rotation: 0.24 * d,
                opacity: fadeOut(6.09, 7.22),
                depth: -0.19,
              },
              {
                kind: 'sprite',
                image: props.ruby,
                x,
                y: -2.18,
                width: 0.96,
                opacity: fadeOut(5.79, 6.51),
                depth: -0.14,
              },
            ];
          }),
          {
            kind: 'sprite',
            image: props.sealGate,
            x: 2.69,
            y: -1.48,
            width: (t) => 2.96 * (open(t) - close(t)),
            rotation: (t) => t * 1.85,
            opacity: 0.86,
            depth: -0.13,
          },
          {
            kind: 'figure',
            image: (t) =>
              charge(t) > 0.59
                ? (latticefangStalker.offensiveImage?.image ?? latticefangStalker.image)
                : latticefangStalker.image,
            x: (t) => 2.77 - 1.19 * charge(t),
            y: 0.09,
            height: (t) => 1.68 + 0.49 * charge(t),
            opacity: (t) => open(t) * (1 - ease(t, 3.67, 4.53)),
            facing: 'backward',
            lift: (t) => charge(t) * 0.63,
          },
          {
            kind: 'sprite',
            image: props.tally,
            x: (t) => 0.74 + 1.95 * throwSeal(t),
            y: (t) => -1.46 - 1.42 * arc(throwSeal(t)),
            width: 0.91,
            rotation: (t) => 3.14 * throwSeal(t),
            opacity: (t) => 1 - close(t),
            depth: 0.26,
          },
          effect(formationSupportSprite, {
            start: 3.38,
            duration: 1.77,
            x: 2.67,
            y: -1.58,
            width: 4.43,
          }),
          effect(lightningSprite, {
            start: 4.61,
            duration: 1.35,
            x: 2.69,
            y: -3.17,
            width: resonant ? 5.79 : 4.7,
          }),
        ];
      },
    },
    complete(outcomes.ward, 'Closed a passage through the obsidian'),
  ],
};
