import type { Position } from '../../../../../types/breakthrough';
import type { VfxSprite } from '../../../../../types/vfx';
import type { WorldSceneInputs, WorldSceneStep } from '../../../../../types/worldScene';
import type { WorldSceneTrack } from '../../../../../types/worldSceneAnimation';
import { sceneRandom } from '../../../../../util/worldSceneAnimation';
import { rootRampart } from '../../../../vfx/materials/root-rampart';
import { cinderHitSprite } from '../../../../vfx/sprites/cinder-hit';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { frostSprite } from '../../../../vfx/sprites/frost';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { jadeStrikeSprite } from '../../../../vfx/sprites/jade-strike';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import { silkWardSprite } from '../../../../vfx/sprites/silk-ward';
import { steelSprite } from '../../../../vfx/sprites/steel';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import { charges, formation } from '../frontier/charge';
import { bindLight, defenders, drawGuard, guardFrame, launch } from '../frontier/guards';
import { hold, pulse } from './motion';
import { flashOpacity } from './segments';

function bladeImpact(style: string) {
  switch (style) {
    case 'frost':
      return frostSprite;
    case 'ember':
      return cinderHitSprite;
    case 'jade':
      return jadeStrikeSprite;
    case 'sun':
      return goldburstSprite;
    default:
      return steelSprite;
  }
}

function defence(inputs: WorldSceneInputs, wave: boolean) {
  const last = wave ? 13.62 : 6.89;
  const field = formation(inputs.location);
  const cast = defenders(inputs, field);
  const breach = Math.max(
    0,
    cast.findIndex((g) => g.breached),
  );
  const attackers = charges(
    inputs.location,
    field,
    cast.map((g) => g.mark),
    breach,
    last,
  );
  const variation = Math.floor(sceneRandom(field.seed) * 3);
  const fallen = cast.findIndex((g) => g.breached && !g.protected);
  return (t: number) => {
    const tracks: WorldSceneTrack[] = [];
    const guards = cast.map(guardFrame);
    function flash(
      sheet: VfxSprite,
      age: number,
      duration: number,
      point: Position,
      lift: number,
      width: number,
      direction = field.direction,
    ) {
      const phase = age / duration;
      if (phase <= 0 || phase >= 1) return;
      tracks.push({
        kind: 'effect',
        sheet,
        phase,
        x: point.x,
        y: point.y - lift,
        depth: point.y + 0.13,
        width,
        facing: direction < 0 ? 'backward' : 'forward',
        opacity: flashOpacity(phase),
      });
    }
    for (const [i, attacker] of attackers.entries()) {
      const target = attacker.sample(t, tracks);
      if (!target || t < 0) continue;
      const { lane, chief, strike, fall, impact } = attacker;
      const { torso } = target;
      const guard = guards[lane];
      const u = t - strike,
        age = t - fall;
      const contact = field.step(guard.mark, 0.93);
      guard.brace = Math.max(guard.brace, pulse(u, -0.91, -0.1, 0.28));
      if (chief && guard.protected) {
        flash(supportCloudSprite, u + 0.64, 1.14, guard.mark, 1.41, 4.5);
        flash(prismHitSprite, u + 0.07, 0.57, contact, 1.45, 3.2);
      } else {
        guard.hit = Math.max(guard.hit, pulse(u, -0.02, 0.15, 0.6));
        flash(impact, u + 0.12, 0.52, contact, 1.49, chief ? 3.9 : 2.8, -field.direction);
      }
      if (!wave) {
        guard.attack = Math.max(guard.attack, pulse(t, 1.14, 1.76, 2.41));
        flash(steelSprite, t - 1.56, 0.61, contact, 1.56, 3.8);
      }
      if (!chief) {
        const counter = pulse(age, -0.76, -0.06, 0.54);
        if (guard.seal) {
          guard.cast = Math.max(guard.cast, counter);
          bindLight(tracks, field, t, guard.mark, target, age);
        } else {
          guard.attack = Math.max(guard.attack, counter);
          if (!guard.hammer && (i + variation) % 2 === 0)
            launch(tracks, field, t, guard, target, fall);
        }
        flash(
          guard.seal ? jadeStrikeSprite : guard.hammer ? rootRampart : steelSprite,
          age + 0.14,
          0.56,
          target,
          torso,
          3.35,
        );
        continue;
      }

      // Surviving allies pin the leader in turn. A ward keeps its wearer in the line.
      let order = 0;
      for (let j = 1; j < guards.length; j++) {
        if (j === fallen) continue;
        const ally = guards[j];
        const at = 11.61 + order * 0.54;
        if (ally.hammer) {
          ally.attack = Math.max(ally.attack, pulse(t, at - 1, at - 0.48, at + 0.38));
          flash(rootRampart, t - at + 0.55, 0.5, field.step(ally.mark, 1.52), 1.03, 2.1);
          flash(rootRampart, t - at + 0.16, 0.6, target, torso, 3.6);
        } else if (ally.seal || order === 0) {
          ally.cast = Math.max(ally.cast, hold(t, at - 1.1, last + 0.56, 0.5));
          bindLight(tracks, field, t, ally.mark, target, t - at);
          flash(
            order ? silkWardSprite : formationSupportSprite,
            t - at + 0.12,
            0.66,
            target,
            torso,
            4,
          );
        } else {
          ally.attack = Math.max(ally.attack, pulse(t, at - 1.05, at - 0.42, at + 0.48));
          launch(tracks, field, t, ally, target, at);
          flash(prismHitSprite, t - at + 0.13, 0.55, target, torso, 3.5);
        }
        order++;
      }
      const captain = guards[0];
      const finish = pulse(age, -1.58, -0.37, 0.87);
      captain.airborne = 0.64 * finish;
      captain.attack = Math.max(captain.attack, finish);
      launch(tracks, field, t, captain, target, fall, true);
      flash(bladeImpact(captain.blade.style), age + 0.1, 0.6, target, torso, 4.5);
    }
    if (t >= 0) {
      const ready = hold(t, 0, last + 1.77, 0.48);
      for (const [i, guard] of guards.entries())
        if (i !== fallen || t < 10) drawGuard(tracks, field, guard, ready);
    }
    return tracks;
  };
}

export function frontier(wave: boolean): WorldSceneStep[] {
  return [
    {
      kind: 'animation',
      duration: wave ? 16 : 9,
      activity: wave ? 'Repelling a beast wave' : 'Defending the frontier',
      tracks: (inputs) => defence(inputs, wave),
      updates({ participants }) {
        const breach = Object.entries(participants).find(([, p]) => p.tags.has('breached'));
        if (!wave || !breach) return [];
        const [role, guard] = breach;
        return [
          {
            at: 10,
            landing: guard.tags.has('ward') ? undefined : role,
            apply() {
              guard.tags.delete('breached');
              if (!guard.tags.delete('ward')) guard.tags.add('wounded');
            },
          },
        ];
      },
    },
    {
      kind: 'update',
      apply({ participants }) {
        for (const p of Object.values(participants)) {
          if (wave && !p.tags.has('wounded')) p.tags.add('friend');
          p.state.deed = 'Defended the frontier';
        }
      },
    },
  ];
}
