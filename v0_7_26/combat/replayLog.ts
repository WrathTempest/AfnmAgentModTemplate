import { ReplayEffects } from './replayEffects';
import { ReplayHealthPage } from './replayHealthPage';
import type { CombatLogEntry, CombatLogView } from '../types/combat';
import type { Translatable } from '../types/translatable';
import { CombatMessageArchive } from './combatMessageArchive';

const ROWS_PER_PAGE = 1024;

// Count the set bits below a row to locate its entry in a densely stored column.
function populationCount(mask: number) {
  mask -= (mask >>> 1) & 0x55555555;
  mask = (mask & 0x33333333) + ((mask >>> 2) & 0x33333333);
  return Math.imul((mask + (mask >>> 4)) & 0x0f0f0f0f, 0x01010101) >>> 24;
}

class SparseColumn<T> {
  private readonly masks = new Uint32Array(ROWS_PER_PAGE / 32);
  private readonly starts = new Uint16Array(ROWS_PER_PAGE / 32);
  private readonly values: T[] = [];
  private lastBlock = -1;

  add(row: number, value: T) {
    const block = row >>> 5;
    if (block !== this.lastBlock) {
      this.starts.fill(this.values.length, this.lastBlock + 1, block + 1);
      this.lastBlock = block;
    }
    this.masks[block] |= 1 << (row & 31);
    this.values.push(value);
  }

  at(row: number): T | undefined {
    const block = row >>> 5;
    const bit = 1 << (row & 31);
    const mask = this.masks[block];
    if (!(mask & bit)) return undefined;
    return this.values[this.starts[block] + populationCount(mask & (bit - 1))];
  }

  atOrBefore(row: number): T | undefined {
    const block = row >>> 5;
    if (block > this.lastBlock) return this.values[this.values.length - 1];
    const through = 0xffffffff >>> (31 - (row & 31));
    return this.values[this.starts[block] + populationCount(this.masks[block] & through) - 1];
  }
}

type Meta = NonNullable<CombatLogEntry['meta']>;

// The common hit annotation varies by amount. Keep one layout per target and lethal flag.
class HitMetadata {
  private readonly amounts: number[] = [];
  private readonly layouts: Meta[] = [];

  record(meta: Meta): Meta | number {
    if (typeof meta.resolvedHit === 'number') {
      const keys = Object.keys(meta);
      if (
        keys.length === 3 &&
        keys[0] === 'resolvedHit' &&
        keys[1] === 'damageTarget' &&
        keys[2] === 'lethalHit'
      ) {
        let layout = this.layouts.findIndex(
          (item) => item.damageTarget === meta.damageTarget && item.lethalHit === meta.lethalHit,
        );
        if (layout < 0 && this.layouts.length < 256) layout = this.layouts.push({ ...meta }) - 1;
        if (layout >= 0) return (this.amounts.push(meta.resolvedHit) - 1) * 256 + layout;
      }
    }
    return { ...meta };
  }

  read(value: Meta | number | undefined) {
    if (typeof value !== 'number') return value;
    return { ...this.layouts[value & 255], resolvedHit: this.amounts[Math.floor(value / 256)] };
  }
}

class RowPage {
  // Positive codes are offsets relative to this row page's first message.
  // Negative codes index shared messages. Zero identifies a custom row.
  codes: Int16Array | Int32Array = new Int16Array(ROWS_PER_PAGE);
  messageBase?: number;
  readonly constants: Translatable[] = [];
  pathIds: Uint16Array | Uint32Array = new Uint16Array(ROWS_PER_PAGE);
  activePrefix = '';
  private readonly prefixes: { start: number; prefix: string }[] = [];

  constructor(readonly paths: string[]) {}

  recordPrefix(row: number, prefix: string) {
    this.activePrefix = prefix;
    this.prefixes.push({ start: row, prefix });
  }

  pathAt(row: number) {
    const code = this.pathIds[row];
    const path = this.paths[Math.floor(code / 2)];
    if (!(code & 1)) return path;
    const prefix =
      this.prefixes.length === 1
        ? this.prefixes[0]
        : this.prefixes.findLast((entry) => entry.start <= row)!;
    return prefix.prefix + path;
  }
  readonly actors: { entity: CombatLogEntry['entity']; partyId: CombatLogEntry['partyId'] }[] = [];
  actorIds: Uint8Array | Uint16Array = new Uint8Array(ROWS_PER_PAGE);
  health?: ReplayHealthPage;
  lastStateId = 0;
  stateIds?: SparseColumn<number>;
  effects?: SparseColumn<number>;
  metadata?: SparseColumn<Meta | number>;
  readonly ordinary: CombatLogEntry[] = [];
}

/** Rows with encodable messages stay in columns until a reader asks for them. */
export class ReplayLog implements CombatLogView {
  private readonly listeners = new Set<(entry: CombatLogEntry, index: number) => void>();
  subscribe(listener: (entry: CombatLogEntry, index: number) => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  publish(entry: CombatLogEntry, index = this.length - 1) {
    for (const listener of this.listeners) listener(entry, index);
  }
  private readonly pages: RowPage[] = [];
  private readonly prefix: CombatLogEntry[] = [];
  private readonly paths: string[] = [];
  private readonly pathIds = new Map<string, number>();
  private roundPrefix = '';
  private readonly constantIds = new Map<Translatable, number>();
  private readonly pagePathIds = new Map<string, number>();
  private readonly hitMetadata = new HitMetadata();
  private readonly effectArchive = new ReplayEffects();
  readonly archive = new CombatMessageArchive();
  length = 0;

  private lastHealthPage?: RowPage;
  private lastHealthId = 0;
  private lastHealth?: CombatLogEntry['state'];

  private healthAt(page: RowPage, row: number) {
    const id = page.stateIds?.atOrBefore(row);
    if (!id) return undefined;
    if (this.lastHealthPage !== page || this.lastHealthId !== id) {
      this.lastHealthPage = page;
      this.lastHealthId = id;
      this.lastHealth = page.health!.at(id);
    }
    return this.lastHealth;
  }

  finishBatch() {
    this.pages.at(-1)?.health?.finishBatch();
  }

  private appendPage() {
    const index = this.length - this.prefix.length;
    if (index % ROWS_PER_PAGE === 0) {
      this.finishBatch();
      this.pages.push(new RowPage(this.paths));
      this.constantIds.clear();
    }
    return this.pages[Math.floor(index / ROWS_PER_PAGE)];
  }

  appendOrdinary(entry: CombatLogEntry) {
    if (this.length === this.prefix.length) {
      this.prefix.push(entry);
      this.length++;
      this.publish(entry);
      return;
    }
    const page = this.appendPage();
    page.ordinary[(this.length++ - this.prefix.length) % ROWS_PER_PAGE] = entry;
    this.publish(entry);
  }

  appendPacked(entry: CombatLogEntry, code: number | undefined) {
    const { effects, meta, state } = entry;
    const page = this.appendPage();
    const i = (this.length++ - this.prefix.length) % ROWS_PER_PAGE;
    if (code === undefined) {
      let id = this.constantIds.get(entry.message);
      if (id === undefined) {
        id = page.constants.push(entry.message) - 1;
        this.constantIds.set(entry.message, id);
      }
      page.codes[i] = ~id;
    } else {
      page.messageBase ??= code;
      const offset = code - page.messageBase + 1;
      if (offset > 32767 && page.codes instanceof Int16Array)
        page.codes = new Int32Array(page.codes);
      page.codes[i] = offset;
    }
    let pathId = this.pagePathIds.get(entry.path);
    if (pathId === undefined) {
      let relative = this.roundPrefix.length > 0 && entry.path.startsWith(this.roundPrefix);
      if (!relative && entry.path.startsWith('combat.round.')) {
        const dot = entry.path.indexOf('.', 'combat.round.'.length);
        if (dot >= 0) {
          this.roundPrefix = entry.path.slice(0, dot + 1);
          this.pagePathIds.clear();
          relative = true;
        }
      }
      const key = relative ? entry.path.slice(this.roundPrefix.length) : entry.path;
      let id = this.pathIds.get(key);
      if (id === undefined) {
        id = this.paths.push(key) - 1;
        this.pathIds.set(key, id);
      }
      pathId = id * 2 + Number(relative);
      this.pagePathIds.set(entry.path, pathId);
    }
    if (pathId & 1 && page.activePrefix !== this.roundPrefix)
      page.recordPrefix(i, this.roundPrefix);
    if (pathId > 65535 && page.pathIds instanceof Uint16Array)
      page.pathIds = new Uint32Array(page.pathIds);
    page.pathIds[i] = pathId;
    let actor = 0;
    while (actor < page.actors.length) {
      const candidate = page.actors[actor];
      if (candidate.entity === entry.entity && candidate.partyId === entry.partyId) break;
      actor++;
    }
    if (actor === page.actors.length) {
      page.actors.push({ entity: entry.entity, partyId: entry.partyId });
      if (actor === 256) page.actorIds = new Uint16Array(page.actorIds);
    }
    page.actorIds[i] = actor;
    const stateId = state ? (page.health ??= new ReplayHealthPage()).add(state) : 0;
    if (page.lastStateId !== stateId) {
      (page.stateIds ??= new SparseColumn()).add(i, stateId);
      page.lastStateId = stateId;
    }
    if (effects) (page.effects ??= new SparseColumn()).add(i, this.effectArchive.add(effects));
    if (meta) (page.metadata ??= new SparseColumn()).add(i, this.hitMetadata.record(meta));
    this.publish(entry);
  }

  at(index: number): CombatLogEntry | undefined {
    index = Math.trunc(index) || 0;
    if (index < 0) index += this.length;
    if (index < 0 || index >= this.length) return undefined;
    if (index < this.prefix.length) return this.prefix[index];
    index -= this.prefix.length;
    const page = this.pages[Math.floor(index / ROWS_PER_PAGE)];
    const i = index % ROWS_PER_PAGE;
    const code = page.codes[i];
    if (code === 0) return page.ordinary[i];
    const { entity, partyId } = page.actors[page.actorIds[i]];
    const path = page.pathAt(i);
    const state = this.healthAt(page, i);
    const meta = this.hitMetadata.read(page.metadata?.at(i));
    const effects = this.effectArchive.at(page.effects?.at(i));
    if (code < 0)
      return { path, entity, partyId, message: page.constants[~code], effects, meta, state };
    return this.archive.row(
      page.messageBase! + code - 1,
      path,
      entity,
      partyId,
      effects,
      meta,
      state,
    );
  }

  messageKeyAt(index: number): string | undefined {
    if (index < this.prefix.length) return messageKey(this.prefix[index].message);
    const local = index - this.prefix.length;
    const page = this.pages[Math.floor(local / ROWS_PER_PAGE)];
    const i = local % ROWS_PER_PAGE;
    const code = page.codes[i];
    if (code > 0) return this.archive.keyAt(page.messageBase! + code - 1);
    return messageKey(code < 0 ? page.constants[~code] : page.ordinary[i].message);
  }

  messages(start: number, end: number): Translatable[] {
    const messages: Translatable[] = [];
    for (let index = start; index < Math.min(end, this.prefix.length); index++)
      messages.push(this.prefix[index].message);
    for (let index = Math.max(start, this.prefix.length); index < end;) {
      const local = index - this.prefix.length;
      const page = this.pages[Math.floor(local / ROWS_PER_PAGE)];
      const first = local % ROWS_PER_PAGE;
      const count = Math.min(end - index, ROWS_PER_PAGE - first);
      for (let i = first; i < first + count; i++) {
        const code = page.codes[i];
        messages.push(
          code > 0
            ? this.archive.messageAt(page.messageBase! + code - 1)
            : code < 0
              ? page.constants[~code]
              : page.ordinary[i].message,
        );
      }
      index += count;
    }
    return messages;
  }

  pathAt(index: number): string {
    if (index < this.prefix.length) return this.prefix[index].path;
    index -= this.prefix.length;
    const page = this.pages[Math.floor(index / ROWS_PER_PAGE)];
    const i = index % ROWS_PER_PAGE;
    return page.codes[i] === 0 ? page.ordinary[i].path : page.pathAt(i);
  }

  forEachFields(start: number, end: number, visit: FieldVisitor) {
    for (let index = start; index < Math.min(this.prefix.length, end); index++) {
      const row = this.prefix[index];
      visit(row.entity, row.effects, row.meta, row.state, index, row.path);
    }
    for (let index = Math.max(start, this.prefix.length); index < end; index++) {
      const local = index - this.prefix.length;
      const page = this.pages[Math.floor(local / ROWS_PER_PAGE)];
      const i = local % ROWS_PER_PAGE;
      if (page.codes[i] === 0) {
        const row = page.ordinary[i];
        visit(row.entity, row.effects, row.meta, row.state, index, row.path);
      } else {
        visit(
          page.actors[page.actorIds[i]].entity,
          this.effectArchive.at(page.effects?.at(i)),
          this.hitMetadata.read(page.metadata?.at(i)),
          this.healthAt(page, i),
          index,
          page.pathAt(i),
        );
      }
    }
  }

  *[Symbol.iterator]() {
    for (let i = 0; i < this.length; i++) yield this.at(i)!;
  }

  slice(start = 0, end = this.length): CombatLogEntry[] {
    const bound = (n: number) => {
      n = Math.trunc(n) || 0;
      return n < 0 ? Math.max(this.length + n, 0) : Math.min(this.length, n);
    };
    const result: CombatLogEntry[] = [];
    const stop = bound(end);
    for (let i = bound(start); i < stop; i++) result.push(this.at(i)!);
    return result;
  }
}

export type FieldVisitor = (
  entity: CombatLogEntry['entity'],
  effects: CombatLogEntry['effects'],
  meta: CombatLogEntry['meta'],
  state: CombatLogEntry['state'],
  index: number,
  path: string,
) => void;

/** Metrics and summaries can read columns directly without materializing messages or rows. */
export function visitCombatLogFields(
  log: CombatLogView,
  start: number,
  visit: FieldVisitor,
  end = log.length,
) {
  if (log instanceof ReplayLog) return log.forEachFields(start, end, visit);
  for (let i = start; i < end; i++) {
    const row = log.at(i)!;
    visit(row.entity, row.effects, row.meta, row.state, i, row.path);
  }
}

export function combatLogPath(log: CombatLogView, index: number) {
  return log instanceof ReplayLog ? log.pathAt(index) : log.at(index)!.path;
}

function messageKey(message: Translatable): string | undefined {
  return typeof message === 'object' && 'key' in message ? message.key : undefined;
}

export function combatLogMessages(log: CombatLogView, start: number, end: number) {
  return log instanceof ReplayLog
    ? log.messages(start, Math.min(end, log.length))
    : log.slice(start, end).map((entry) => entry.message);
}

export function combatLogMessageKey(log: CombatLogView, index: number) {
  return log instanceof ReplayLog ? log.messageKeyAt(index) : messageKey(log.at(index)!.message);
}
