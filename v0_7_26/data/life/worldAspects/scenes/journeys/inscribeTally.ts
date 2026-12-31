import type { WorldScene } from '../../../../../types/worldScene';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { finishSolo, solo } from '../shared/activities';
import { ease, fadeWindow, smoothStep } from '../shared/motion';
import { props } from '../shared/props';
import { actor, effect, supportPose } from '../shared/segments';

export const inscribeTallyScene: WorldScene = {
  id: 'inscribe-tally',
  inputs: solo('inscribe-tally', ['explore'], ['fate', 'stitchwork']),
  steps: [
    {
      kind: 'animation',
      activity: 'Inscribing a tally',
      duration: 7.1,
      reach: 3,
      tracks() {
        const kneel = (t: number) => fadeWindow(t, 0.17, 5.63, 0.62);
        const write = (t: number) => fadeWindow(t, 0.91, 4.63);
        const done = smoothStep(4.23, 4.75);
        const toss = smoothStep(4.86, 6.18);
        const stroke = (t: number) => t * 6.7;
        const x = (t: number) => 1.4 + 0.85 * toss(t);
        const y = (t: number) => -0.4 - toss(t) * 1.77 - 1.02 * Math.sin(toss(t) * Math.PI);
        return [
          actor({
            pose: (t) => (t > 4.91 && t < 5.68 ? 'offensive' : supportPose(t, 0.3, 6.4)),
            x: 0,
            y: 0,
            lean: (t) => kneel(t) * (0.13 + write(t) * 0.07 * Math.sin(stroke(t))),
            crouch: (t) => 0.56 * kneel(t),
          }),
          { kind: 'shadow', x, y: 0, width: 2.33, opacity: (t) => 0.4 * kneel(t) },
          {
            kind: 'sprite',
            image: props.paper,
            x,
            y,
            width: 2.08,
            rotation: 0.11,
            opacity: (t) => kneel(t) * (1 - done(t)),
          },
          {
            kind: 'sprite',
            image: props.brush,
            x: (t) => x(t) + 0.34 + 0.52 * Math.sin(stroke(t)),
            y: (t) => y(t) - 0.75 - 0.18 * Math.cos(stroke(t)),
            width: 1.61,
            rotation: (t) => -0.15 + 0.2 * Math.cos(stroke(t)),
            opacity: write,
            depth: 0.22,
          },
          effect(formationSupportSprite, {
            start: 3.64,
            duration: 1.4,
            x: 1.4,
            y: -0.85,
            width: 4.64,
          }),
          {
            kind: 'sprite',
            image: props.tally,
            x,
            y,
            width: 1.24,
            rotation: (t) => 1.28 * (1 - toss(t)),
            opacity: (t) => done(t) * (1 - ease(t, 5.98, 6.41)),
          },
          effect(cinderHitSprite, { start: 5.77, duration: 1.3, x, y, width: 3.87 }),
        ];
      },
    },
    finishSolo('inscribe-tally', 'Inscribed a tally', (p) => {
      p.item = 'tally';
      p.state.itemSeed = p.seed;
    }),
  ],
};
