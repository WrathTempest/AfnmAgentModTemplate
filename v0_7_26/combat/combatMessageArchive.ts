import { deflateSync, inflateSync } from 'fflate';
import type { CombatLogEntry } from '../types/combat';
import type { Translatable, TranslatableString } from '../types/translatable';

const PAGE_BYTES = 65536;
const MAX_MESSAGE_BYTES = 2560;
// The low two bits distinguish inline signed integers from table indices.
const INTEGER = 0;
const STRING = 1;
const TEMPLATE = 2;
const DOUBLE = 3;
type Variables = NonNullable<TranslatableString['variables']>;

/** One copy of the key and argument names serves every occurrence of a translation.
 * A page stores only template references and argument values in preorder. */
class Template {
  readonly keys: string[];
  readonly descriptor: TranslatableString;
  readonly contextField: boolean;
  readonly variablesField: boolean;

  constructor(
    readonly id: number,
    message: TranslatableString,
    variables?: Variables,
  ) {
    this.keys = Object.keys(variables ?? {});
    this.contextField = Object.hasOwn(message, 'context');
    this.variablesField = Object.hasOwn(message, 'variables');
    this.descriptor = variables ? { ...message, variables: {} } : { ...message };
  }
}

// Retain decompressed bytes for adjacent historical reads, including reads across a page boundary.
class MessageReadCache {
  private first?: { source: Uint8Array; bytes: Uint8Array };
  private second?: { source: Uint8Array; bytes: Uint8Array };

  get(source: Uint8Array) {
    if (this.first?.source === source) return this.first.bytes;
    const page = this.second ?? { source, bytes: new Uint8Array(PAGE_BYTES) };
    if (this.second?.source !== source) {
      inflateSync(source, { out: page.bytes });
      page.source = source;
    }
    this.second = this.first;
    this.first = page;
    return page.bytes;
  }
}

class MessagePage {
  length = 0;
  private bytes: Uint8Array | undefined = new Uint8Array(PAGE_BYTES);
  private compressed?: Uint8Array;
  private text?: string;
  private offsets?: Uint32Array;
  private readonly strings: string[] = [];
  private indexes?: Map<string, number> = new Map();
  private readonly doubles: number[] = [];

  private doubleIds?: Map<number, number> = new Map();
  constructor(
    private readonly templates: Template[],
    private readonly cache: MessageReadCache,
  ) {}

  get stringCount() {
    return this.strings.length;
  }
  get doubleCount() {
    return this.doubles.length;
  }
  seal() {
    this.indexes = undefined;
    this.doubleIds = undefined;
    // Custom messages can carry arbitrarily large strings. Bound the temporary join.
    const characters = this.strings.reduce((sum, value) => sum + value.length, 0);
    if (characters <= 1024 * 1024) {
      this.text = this.strings.join('');
      this.offsets = new Uint32Array(this.strings.length + 1);
      for (let i = 0; i < this.strings.length; i++)
        this.offsets[i + 1] = this.offsets[i] + this.strings[i].length;
      this.strings.length = 0;
    }
    const packed = deflateSync(this.bytes!.subarray(0, this.length), { level: 1 });
    if (packed.length < this.length) {
      this.compressed = packed;
      this.bytes = undefined;
    }
  }

  rewind(bytes: number, strings: number, doubles: number) {
    this.length = bytes;
    while (this.strings.length > strings) {
      const last = this.strings.pop();
      if (last !== undefined) this.indexes?.delete(last);
    }
    while (this.doubles.length > doubles) this.doubleIds?.delete(this.doubles.pop()!);
  }

  push(word: number) {
    while (word >= 128) {
      this.bytes![this.length++] = (word & 127) | 128;
      word >>>= 7;
    }
    this.bytes![this.length++] = word;
  }
  scalar(value: string | number) {
    if (typeof value === 'string') {
      const indexes = this.indexes;
      if (!indexes) throw new Error('Closed combat log page');
      let id = indexes.get(value);
      if (id === undefined) {
        id = this.strings.length;
        this.strings.push(value);
        indexes.set(value, id);
      }
      this.push(id * 4 + STRING);
    } else if (
      (value | 0) === value &&
      value >= -536870912 &&
      value < 536870912 &&
      !Object.is(value, -0)
    ) {
      this.push((value < 0 ? -value * 2 - 1 : value * 2) * 4 + INTEGER);
    } else {
      let id = this.doubleIds!.get(value);
      if (id === undefined) {
        id = this.doubles.push(value) - 1;
        this.doubleIds!.set(value, id);
      }
      this.push(id * 4 + DOUBLE);
    }
  }

  private readWord(cursor: { offset: number; bytes: Uint8Array }): number {
    let byte = cursor.bytes[cursor.offset++];
    let word = byte & 127;
    let shift = 7;
    while (byte >= 128) {
      byte = cursor.bytes[cursor.offset++];
      word |= (byte & 127) << shift;
      shift += 7;
    }
    return word >>> 0;
  }

  keyAt(offset: number): string {
    return this.templates[
      this.readWord({ offset, bytes: this.bytes ?? this.cache.get(this.compressed!) }) >>> 2
    ].descriptor.key;
  }

  read(offset: number): Translatable {
    const cursor = { offset, bytes: this.bytes ?? this.cache.get(this.compressed!) };
    return this.readTemplate(this.templates[this.readWord(cursor) >>> 2], cursor);
  }

  private readTemplate(
    template: Template,
    cursor: { offset: number; bytes: Uint8Array },
  ): TranslatableString {
    if (!template.descriptor.variables) return { ...template.descriptor };
    const variables: Variables = {};
    for (const key of template.keys) {
      const word = this.readWord(cursor);
      const id = word >>> 2;
      switch (word & 3) {
        case INTEGER:
          variables[key] = id & 1 ? -(id + 1) / 2 : id / 2;
          break;
        case STRING:
          variables[key] = this.offsets
            ? this.text!.slice(this.offsets[id], this.offsets[id + 1])
            : this.strings[id];
          break;
        case DOUBLE:
          variables[key] = this.doubles[id];
          break;
        case TEMPLATE:
          variables[key] = this.readTemplate(this.templates[id], cursor);
          break;
      }
    }
    return { ...template.descriptor, variables };
  }
}

/** Only the message is packed. Streaming consumers can inspect health and effects
 * without decoding it. The own enumerable accessor also works with structuredClone,
 * JSON.stringify and object spread, so the public log stays ordinary game data. */
class RecordedEntry implements CombatLogEntry {
  #page: MessagePage;
  #offset: number;
  declare path: string;
  declare entity: CombatLogEntry['entity'];
  declare partyId?: string;
  declare message: Translatable;
  declare effects?: CombatLogEntry['effects'];
  declare meta?: CombatLogEntry['meta'];
  declare state?: CombatLogEntry['state'];

  private static readonly messageProperty = {
    enumerable: true,
    configurable: true,
    get(this: RecordedEntry) {
      return this.#page.read(this.#offset);
    },
  };

  static templateKey(entry: CombatLogEntry) {
    if (#page in entry) return entry.#page.keyAt(entry.#offset);
  }

  constructor(
    page: MessagePage,
    offset: number,
    path: string,
    entity: CombatLogEntry['entity'],
    partyId: CombatLogEntry['partyId'],
    effects: CombatLogEntry['effects'],
    meta: CombatLogEntry['meta'],
    state: CombatLogEntry['state'],
  ) {
    this.#page = page;
    this.#offset = offset;
    this.path = path;
    this.entity = entity;
    this.partyId = partyId;
    Object.defineProperty(this, 'message', RecordedEntry.messageProperty);
    this.effects = effects;
    this.meta = meta;
    this.state = state;
  }
}

/** Lets semantic log scans skip unrelated messages without unpacking their arguments. */
export const recordedMessageKey = RecordedEntry.templateKey;

/** Custom mod fields and property order survive through the ordinary row path. */
export function isStandardCombatRow(entry: CombatLogEntry) {
  const keys = Object.keys(entry);
  return (
    keys.length === 7 &&
    keys[0] === 'path' &&
    keys[1] === 'entity' &&
    keys[2] === 'partyId' &&
    keys[3] === 'message' &&
    keys[4] === 'effects' &&
    keys[5] === 'meta' &&
    keys[6] === 'state'
  );
}

export class CombatMessageArchive {
  private readonly templates = new Map<string, Template>();
  private readonly layouts: Template[] = [];
  private readonly cache = new MessageReadCache();
  private readonly pages: MessagePage[] = [];
  private page?: MessagePage;

  pack(entry: CombatLogEntry, message: Exclude<Translatable, string>): CombatLogEntry | undefined {
    const code = this.encode(entry, message);
    if (code === undefined) return undefined;
    return this.row(
      code,
      entry.path,
      entry.entity,
      entry.partyId,
      entry.effects,
      entry.meta,
      entry.state,
    );
  }

  keyAt(code: number) {
    return this.pages[Math.floor(code / PAGE_BYTES)].keyAt(code % PAGE_BYTES);
  }

  messageAt(code: number) {
    return this.pages[Math.floor(code / PAGE_BYTES)].read(code % PAGE_BYTES);
  }

  row(
    code: number,
    path: string,
    entity: CombatLogEntry['entity'],
    partyId: CombatLogEntry['partyId'],
    effects: CombatLogEntry['effects'],
    meta: CombatLogEntry['meta'],
    state: CombatLogEntry['state'],
  ) {
    return new RecordedEntry(
      this.pages[Math.floor(code / PAGE_BYTES)],
      code % PAGE_BYTES,
      path,
      entity,
      partyId,
      effects,
      meta,
      state,
    );
  }

  encode(entry: CombatLogEntry, message: Exclude<Translatable, string>): number | undefined {
    if (!('key' in message)) return undefined;
    if (!isStandardCombatRow(entry)) return undefined;
    if (!this.page || this.page.length > PAGE_BYTES - MAX_MESSAGE_BYTES - 4) {
      this.page?.seal();
      this.page = new MessagePage(this.layouts, this.cache);
      this.pages.push(this.page);
    }
    const page = this.page;
    const start = page.length;
    const strings = page.stringCount;
    const doubles = page.doubleCount;
    if (!this.write(page, message, 0, start + MAX_MESSAGE_BYTES)) {
      page.rewind(start, strings, doubles);
      return undefined;
    }
    return (this.pages.length - 1) * PAGE_BYTES + start;
  }

  private write(
    page: MessagePage,
    message: TranslatableString,
    depth: number,
    limit: number,
  ): boolean {
    const values = message.variables;
    if (depth > 32 || page.length >= limit) return false;
    const contextField = Object.hasOwn(message, 'context');
    const variablesField = values !== undefined || Object.hasOwn(message, 'variables');
    // Mods can supply extended descriptors. Keep these on the normal copy path.
    if (Object.keys(message).length !== 2 + Number(contextField) + Number(variablesField))
      return false;
    let template = this.templates.get(message.key);
    if (!template) {
      if (this.templates.size >= 1024) return false;
      template = new Template(this.layouts.length, message, values);
      if (template.keys.includes('__proto__')) return false;
      this.layouts.push(template);
      this.templates.set(message.key, template);
    }
    if (
      !!values !== !!template.descriptor.variables ||
      message.context !== template.descriptor.context ||
      contextField !== template.contextField ||
      variablesField !== template.variablesField
    )
      return false;
    page.push(template.id * 4 + TEMPLATE);
    if (!values) return true;
    let count = 0;
    for (const key in values) {
      if (page.length >= limit || key !== template.keys[count++]) return false;
      const value = values[key];
      if (typeof value === 'object') {
        if (!('key' in value) || !this.write(page, value, depth + 1, limit)) return false;
      } else page.scalar(value);
    }
    return count === template.keys.length;
  }
}
