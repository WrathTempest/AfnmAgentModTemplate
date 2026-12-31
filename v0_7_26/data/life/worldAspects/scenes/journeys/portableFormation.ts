import type { WorldScene } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { finishSolo, solo } from '../shared/activities';
import { fadeWindow, mix } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect } from '../shared/segments';

export const portableFormationScene: WorldScene = {
  id: 'portable-formation',
  inputs: solo(
    'portable-formation',
    ['patrol', 'explore'],
    ['tempering', 'stitchwork', 'halfmade'],
  ),
  steps: [
    {
      kind: 'animation',
      activity: 'Laying a formation',
      duration: 8.1,
      reach: 3,
      tracks() {
        const lay = (t: number) => fadeWindow(t, 0.17, 7.71, 0.89);
        const stepBack = (t: number) => fadeWindow(t, 1.12, 7.12, 0.86);
        const press = (t: number) => fadeWindow(t, 3.53, 5.55, 0.34);
        const x = 1.21;
        const y = -0.5;
        return [
          actor({
            pose: (t) => (press(t) > 0.45 ? 'offensive' : lay(t) > 0.2 ? 'support' : 'idle'),
            x: (t) => -stepBack(t) * 0.99,
            y: 0,
            lean: (t) => 0.13 * press(t),
            crouch: (t) => 0.55 * lay(t) * (1 - stepBack(t)),
          }),
          { kind: 'shadow', x, y: 0, width: 2.94, opacity: (t) => lay(t) * 0.53 },
          {
            kind: 'sprite',
            image: props.disc,
            x,
            y,
            width: (t) => 2.28 * lay(t),
            rotation: (t) => 0.7 * stepBack(t),
            opacity: lay,
          },
          ...[0, 1, 2].flatMap((i): WorldSceneTrack[] => {
            const angle = (i * Math.PI * 2) / 3 - Math.PI / 2;
            const set = (t: number) => fadeWindow(t, 1.21 + i * 0.61, 6.86 - i * 0.28, 0.64);
            const dx = x + 0.77 * Math.cos(angle);
            const dy = y + 0.77 * Math.sin(angle);
            return [
              {
                kind: 'sprite',
                image: props.jade,
                x: (t) => mix(-0.39, dx, set(t)),
                y: (t) => mix(-2.05, dy, set(t)) - Math.sin(Math.PI * set(t)),
                width: 0.74,
                opacity: set,
                depth: 0.21,
              },
              {
                kind: 'effect',
                sheet: goldburstSprite,
                phase: (t) => (t - 3.32 - i * 0.33) / 0.67,
                x: dx,
                y: dy,
                width: 1.77,
                opacity: 0.9,
                depth: 0.26,
              },
            ];
          }),
          effect(formationSupportSprite, {
            start: 4.24,
            duration: 1.93,
            x,
            y: y - 0.8,
            width: 5.96,
            depth: 0.33,
          }),
        ];
      },
    },
    finishSolo('portable-formation', 'Laid a formation', (p) => {
      p.item = 'disc';
      p.state.itemSeed = p.seed;
    }),
  ],
};
