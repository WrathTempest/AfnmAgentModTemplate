import type { AnimationType } from '../../../../../types/entityImage';
import type {
  WorldSceneInputs,
  WorldSceneParticipant,
  WorldSceneStep,
} from '../../../../../types/worldScene';
import type {
  WorldFacing,
  WorldSceneTrack,
  WorldSpriteTrack,
} from '../../../../../types/worldSceneAnimation';
import { hollowbackBeetle } from '../../../../monsters/lifeFlourishing/hollowbackBeetle';
import { latticefangStalker } from '../../../../monsters/lifeFlourishing/latticefangStalker';
import { jaderendStalker } from '../../../../monsters/pillarCreation/jaderendStalker';
import { clawRakeSprite } from '../../../../vfx/sprites/claw-rake';
import { formationSupportSprite } from '../../../../vfx/sprites/formation-support';
import { goldburstSprite } from '../../../../vfx/sprites/goldburst';
import { prismHitSprite } from '../../../../vfx/sprites/prism-hit';
import { steelSprite } from '../../../../vfx/sprites/steel';
import { supportCloudSprite } from '../../../../vfx/sprites/support-cloud';
import { supportQiSprite } from '../../../../vfx/sprites/support-qi';
import { equipment, pairedSword } from './equipment';
import { ease, smoothStep } from './motion';
import { props, parcelWidth } from './props';
import { flash } from './segments';

type Side = 'traveller' | 'partner';

/** Three exchanges. The final attack belongs to the winner. */
function exchanges(winner: Side) {
  return [
    { at: 1.33, attacker: 'traveller' },
    { at: 2.62, attacker: 'partner' },
    { at: 4.05, attacker: winner },
  ];
}

function footwork(role: Side, winner: Side, practice: boolean) {
  const side = role === 'traveller' ? 1 : -1;
  const beats = exchanges(winner);
  const lunge = (t: number) =>
    beats.reduce(
      (sum, { at, attacker }) =>
        attacker === role
          ? sum + ease(t, at - 0.49, at - 0.02) * (1 - ease(t, at, at + 0.46))
          : sum,
      0,
    );
  const recoil = (t: number) =>
    beats.reduce(
      (sum, { at, attacker }) =>
        attacker !== role && t >= at && t < at + 0.52
          ? sum + 0.6 * Math.sin((Math.PI * (t - at)) / 0.52)
          : sum,
      0,
    );
  const pose = (t: number): AnimationType => {
    if (practice && (t < 0.65 || t > 5.52)) return 'support';
    for (const { at, attacker } of beats) {
      if (attacker === role && t > at - 0.34 && t < at + 0.45) return 'offensive';
      if (attacker !== role && t >= at && t < at + 0.52) return practice ? 'support' : 'hit';
    }
    return 'idle';
  };
  return {
    pose,
    x: (t: number) => side * (1.85 * lunge(t) - recoil(t)),
    y: (t: number) => -0.41 * lunge(t),
  };
}

interface Bout {
  winner: Side;
  practice?: boolean;
  beast?: boolean;
  award?: WorldSpriteTrack['image'];
  protectedRole?: Side;
  fallen?: string;
}

export function duel(
  { participants, location }: WorldSceneInputs,
  { winner, practice = false, beast = false, award, protectedRole, fallen }: Bout,
): WorldSceneTrack[] {
  const tracks: WorldSceneTrack[] = [];
  const gap = beast ? 4.9 : 4.7;
  function fighter(role: Side, side: number, facing: WorldFacing) {
    const person = participants[role];
    const motion = footwork(role, winner, practice);
    const origin = role === 'traveller' ? 0 : gap;
    const x = (t: number) => origin + motion.x(t);
    const end = fallen === role ? 4.05 : undefined;
    const { y, pose } = motion;
    if (beast && role === 'partner') {
      // Two hunt slots use the same stalker artwork.
      const pack = [jaderendStalker, jaderendStalker, latticefangStalker, hollowbackBeetle];
      const enemy = pack[Math.abs(participants.traveller.seed ?? 0) % pack.length];
      const pass = (t: number) => 1 - ease(t, 0, 1.3) + ease(t, 4.37, 5.57);
      tracks.push({
        kind: 'figure',
        height: 3.96,
        x: (t) => x(t) + pass(t) * 6,
        y,
        facing,
        opacity: (t) => 1 - pass(t),
        image: (t) =>
          pose(t) === 'offensive'
            ? (enemy.offensiveImage?.image ?? enemy.image)
            : pose(t) === 'hit'
              ? (enemy.hitImage?.image ?? enemy.image)
              : enemy.image,
      });
      return;
    }
    tracks.push({ kind: 'actor', participant: role, x, y, pose, facing, end });
    if (person.tags.has('blade') || award) {
      const attack = (t: number) => pose(t) === 'offensive';
      tracks.push({
        kind: 'sprite',
        end,
        image: award
          ? pairedSword(participants.traveller, participants.partner, person).sword
          : equipment.sword(person),
        facing,
        width: 1.96,
        depth: y,
        x: (t) => x(t) + side * (attack(t) ? 1.48 : 0.84),
        y: (t) => y(t) - (attack(t) ? 1.33 : 1.75),
        rotation: (t) => side * (attack(t) ? -2.38 : -3.37),
      });
    }
    if (person.tags.has('courier'))
      tracks.push({
        kind: 'sprite',
        end,
        image: props.parcel,
        width: parcelWidth,
        depth: y,
        x: (t) => x(t) + side * 0.59,
        y: (t) => y(t) - 1.3,
        rotation: -0.13,
      });
    if (person.tags.has('ward') && protectedRole === role)
      tracks.push(
        flash(supportCloudSprite, {
          start: 2.22,
          duration: 2.23,
          x: origin,
          y: -1.51,
          width: 6.25,
        }),
        flash(prismHitSprite, {
          start: 3.84,
          duration: 1.13,
          x: origin,
          y: -1.84,
          width: 5.1,
        }),
      );
  }
  fighter('traveller', 1, 'forward');
  fighter('partner', -1, 'backward');
  for (const { at, attacker } of exchanges(winner)) {
    const back = attacker === 'partner';
    tracks.push(
      flash(back && beast ? clawRakeSprite : at === 4.05 ? goldburstSprite : steelSprite, {
        start: at - 0.19,
        duration: 0.71,
        x: back ? 0 : gap,
        y: -1.4,
        depth: 0,
        width: 4.65,
        facing: back ? 'backward' : 'forward',
      }),
    );
  }
  if (participants.ally) {
    const { x, y } = location.marks?.ally ?? { x: -3.1, y: -0.35 };
    tracks.push(
      { kind: 'actor', participant: 'ally', pose: 'support', x, y },
      flash(supportQiSprite, { start: 0.3, duration: 2.4, x, y: y - 1.4, width: 4.65, depth: y }),
      flash(supportCloudSprite, {
        start: 1.82,
        duration: 1.83,
        x: 0,
        y: -1.45,
        width: 5.35,
        depth: 0.05,
      }),
    );
  }
  if (award) {
    const x = winner === 'traveller' ? 0 : gap;
    const rise = smoothStep(4.65, 5.43);
    tracks.push(
      flash(formationSupportSprite, {
        start: 0,
        duration: 1.74,
        x: gap / 2,
        y: -1.72,
        depth: -0.1,
        width: 6.75,
      }),
      {
        kind: 'sprite',
        image: award,
        depth: 0.12,
        x,
        y: (t) => -2 - 1.96 * rise(t),
        width: (t) => 1.36 * rise(t) * (1 - ease(t, 6.43, 6.93)),
      },
      flash(goldburstSprite, {
        start: 4.92,
        duration: 1.49,
        x,
        y: -3.81,
        width: 5.23,
        depth: 0.12,
      }),
    );
  }
  return tracks;
}

export function contest(final: boolean): WorldSceneStep {
  function skill(p: WorldSceneParticipant) {
    return (
      (p.tags.has('blade') && !p.tags.has('broken') ? 0.16 : 0) +
      (p.tags.has('advanced') ? 0.12 : 0)
    );
  }
  function round(winner: Side): WorldSceneStep[] {
    return [
      {
        kind: 'animation',
        activity: final ? 'Sword trial final' : 'Sword trial qualifier',
        duration: 7,
        tracks: (inputs) =>
          duel(inputs, { winner, practice: true, award: final ? props.disc : props.tally }),
      },
      {
        kind: 'update',
        apply({ participants: { traveller: a, partner: b } }) {
          a.tags.add('opponent');
          a.state.opponent = b.seed;
          a.state.wonTrial = winner === 'traveller';
          if (final) (winner === 'traveller' ? a : b).tags.add('crowned');
          if (winner === 'traveller') a.plan = final ? ['meditate', 'breakthrough'] : ['final'];
          else {
            if (a.tags.has('blade')) a.tags.add('broken');
            a.plan = ['art-stone-splitting-palm', 'art-returning-sword', 'trial'];
          }
        },
      },
    ];
  }
  return {
    kind: 'branch',
    when: ({ participants: { traveller, partner }, random = Math.random }) =>
      random() < 0.5 + skill(traveller) - skill(partner),
    then: round('traveller'),
    otherwise: round('partner'),
  };
}

/** Decide the outcome when the encounter begins. Only the blow changes the resident. */
export function strike(victim: Side, kind: 'hunt' | 'ambush' | 'conflict') {
  return ({ participants, random = Math.random }: WorldSceneInputs) => {
    if (kind === 'hunt' && (participants.ally || random() >= 0.17)) return [];
    const target = participants[victim];
    const opponent = participants[victim === 'traveller' ? 'partner' : 'traveller'];
    const ward = target.tags.has('ward');
    const fallen = ward ? (kind === 'conflict' ? opponent : undefined) : target;
    const hit = fallen && (kind !== 'ambush' || random() < 0.46);
    const injury = hit && (random() < 0.24 ? 'dead' : 'wounded');
    return [
      {
        at: 4.05,
        landing: injury ? (fallen === participants.traveller ? 'traveller' : 'partner') : undefined,
        apply() {
          if (ward) {
            target.tags.delete('ward');
            target.state.deed = 'A jade ward turned the blow';
          }
          if (!fallen || !injury) return;
          fallen.tags.add(injury);
          if (kind === 'conflict') {
            fallen.tags.add('foe');
            fallen.state.opponent = (ward ? target : opponent).seed;
          }
        },
      },
    ];
  };
}

export function clash(victim: Side, beast = false): WorldSceneStep[] {
  return [
    {
      kind: 'animation',
      activity: beast ? 'Fighting off a beast' : 'Settling a dispute',
      duration: 6,
      tracks: (inputs, updates) =>
        duel(inputs, {
          winner: updates?.some((change) => change.landing === 'traveller')
            ? 'partner'
            : 'traveller',
          protectedRole: victim,
          fallen: updates?.find((change) => change.landing)?.landing,
          beast,
        }),
      updates: strike(victim, beast ? 'ambush' : 'conflict'),
    },
    {
      kind: 'update',
      apply({ participants }) {
        const p = participants[victim];
        if (beast && !p.tags.has('dead') && !p.tags.has('wounded')) p.tags.add('lostCargo');
      },
    },
  ];
}
