import { getBattleArtResource } from './targetting';
import { stormCanopy } from '../data/battleArts/cloud/stormCanopy/stormCanopy';
import { lunarShroud } from '../data/battleArts/celestial/lunarShroud/lunarShroud';
import type { BattleEncounter, BattlePosition } from '../types/battle';
import type { BattleArtType, BattleSchool } from '../types/battleArt';
import type { BattleVisualEvent } from '../types/battleSimulation';
import { projectBattlePosition } from './arenaGeometry';

export type BattleGroundKind =
  | 'crater'
  | 'blood'
  | 'roots'
  | 'wind'
  | 'lightning'
  | 'gouge'
  | 'scorch'
  | 'lunar'
  | 'script'
  | 'glass'
  | 'threads'
  | 'dust';

export interface BattleGroundMark {
  id: number;
  time: number;
  school: BattleSchool | 'none';
  kind: BattleGroundKind;
  position: BattlePosition;
  radius: number;
  angle: number;
  seed: number;
  strength: number;
  variant: number;
}

export const BATTLE_GROUND_LIMIT = 96;
const LOCAL_RADIUS = 55;
const LOCAL_LIMIT = 3;
const SCHOOL_LIMIT = 24;
const strength: Record<BattleArtType, number> = {
  martial: 0.25,
  utility: 0.4,
  special: 0.65,
  lifesaving: 0.75,
  finisher: 1,
};

/** A separate cosmetic hash keeps geometry stable without touching simulation randomness. */
export function groundNoise(seed: number, index: number): number {
  let value = Math.imul(seed ^ Math.imul(index + 1, 374761393), 668265263);
  value = Math.imul(value ^ (value >>> 13), 1274126177);
  return ((value ^ (value >>> 16)) >>> 0) / 4294967296;
}

function groundKind(event: BattleVisualEvent): BattleGroundKind | undefined {
  if (event.art.vfx?.length === 0) return;
  const damage = event.kind === 'damage' && (event.amount ?? 0) > 0;
  switch (event.art.school) {
    case 'fist':
      return damage ? 'crater' : undefined;
    case 'blood':
      return damage ? 'blood' : undefined;
    case 'blossom':
      return damage || ['stun', 'summon', 'field'].includes(event.kind)
        ? 'roots'
        : undefined;
    case 'cloud':
      return damage
        ? getBattleArtResource(event.art) === stormCanopy.name
          ? 'wind'
          : 'lightning'
        : undefined;
    case 'weapon':
      return damage ? 'gouge' : undefined;
    case 'celestial':
      return damage
        ? getBattleArtResource(event.art) === lunarShroud.name
          ? 'lunar'
          : 'scorch'
        : undefined;
    case 'enlightenment':
      return damage || ['field', 'stun'].includes(event.kind)
        ? 'script'
        : undefined;
    case 'illusion':
      return damage ? 'glass' : undefined;
    case 'fate':
      return damage || ['createBuff', 'stun'].includes(event.kind)
        ? 'threads'
        : undefined;
    case 'none':
      return damage ? 'dust' : undefined;
  }
}

/** Bounded, presentation-only history. Transient simulation events can expire independently. */
export class BattleGroundEffects {
  private marks: BattleGroundMark[] = [];
  private sequence = 0;
  private time = 0;
  private cooldowns = new Map<string, number>();

  get active(): readonly BattleGroundMark[] {
    return this.marks;
  }

  clear(): void {
    this.marks = [];
    this.sequence = 0;
    this.time = 0;
    this.cooldowns.clear();
  }

  update(
    events: readonly BattleVisualEvent[],
    encounter: Pick<BattleEncounter, 'width' | 'depth'>,
    time: number,
  ): void {
    if (time < this.time) this.clear();
    this.time = time;
    for (const event of events) {
      if (event.id <= this.sequence || event.time > time) continue;
      this.sequence = event.id;
      const kind = groundKind(event);
      if (!kind) continue;
      const key = `${event.caster}:${event.art.type}`;
      if ((this.cooldowns.get(key) ?? -Infinity) > event.time) continue;
      // Compress damage/Power so heavy blows read larger without realm scaling overwhelming the arena.
      // Non-damage effects and older visual events retain their art-type sizing.
      const weight =
        event.kind === 'damage' &&
        event.impact !== undefined &&
        Number.isFinite(event.impact)
          ? Math.min(1, Math.log2(1 + Math.max(0, event.impact)) / 4)
          : strength[event.art.type];
      const point = projectBattlePosition(event.to, encounter);
      const from = projectBattlePosition(event.from, encounter);
      const seed = event.id;
      const line = event.shape?.kind === 'line';
      const variant = line
        ? 0
        : event.shape?.kind === 'cone'
          ? 1
          : event.shape?.kind === 'circle'
            ? 2
            : event.art.type === 'finisher'
              ? 4
              : Math.floor(groundNoise(seed, 3) * 4);
      const direction = Math.atan2((point.y - from.y) / 0.48, point.x - from.x);
      // Portraits are about 100 arena pixels tall. Ordinary hits leave marks around a foot wide.
      const radius =
        1.3 *
        Math.min(
          30,
          (8 + weight * 16) *
            (0.9 + groundNoise(seed, 2) * 0.2) *
            (line ? 1.3 : 1),
        );
      const position = {
        x: point.x + (groundNoise(seed, 0) - 0.5) * 8,
        y: point.y + (groundNoise(seed, 1) - 0.5) * 4,
      };
      const mark: BattleGroundMark = {
        id: event.id,
        time: event.time,
        kind,
        school: event.art.school,
        position,
        radius,
        angle:
          variant === 2 || variant === 4
            ? groundNoise(seed, 4) * Math.PI * 2
            : direction + (line ? 0 : (groundNoise(seed, 4) - 0.5) * 0.35),
        seed,
        strength: weight,
        variant,
      };
      const local = this.marks.filter(
        (previous) =>
          Math.hypot(
            previous.position.x - position.x,
            (previous.position.y - position.y) / 0.48,
          ) < Math.max(LOCAL_RADIUS, (previous.radius + mark.radius) * 0.85),
      );
      // Reserve an extra local slot for a major impact without deleting existing damage.
      const localLimit = LOCAL_LIMIT + Number(event.art.type === 'finisher');
      if (local.length >= localLimit) continue;
      const school = this.marks.filter(
        (previous) => previous.school === mark.school,
      );
      if (
        school.length >= SCHOOL_LIMIT ||
        this.marks.length >= BATTLE_GROUND_LIMIT
      )
        continue;
      this.marks.push(mark);
      // A whole area hit or rapid multi-hit volley leaves one coherent mark per caster.
      this.cooldowns.set(
        key,
        event.time + (event.art.type === 'martial' ? 1.5 : 0.4),
      );
    }
    // Prune after processing so batching events cannot bypass a previous cooldown.
    for (const [key, until] of this.cooldowns)
      if (until <= time) this.cooldowns.delete(key);
  }
}
