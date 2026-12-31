import { cloneDeep } from 'lodash';
import type { CombatLogEffects } from '../types/combat';

interface EffectFormat {
  id: number;
  latest: number;
  read: (amount: number) => CombatLogEffects;
}

/** A typical effect is one numeric change. Store its source, field and optional buff
 * name once for the fight. Each different amount then needs just a number and a format ID. */
export class ReplayEffects {
  private readonly formats: EffectFormat[] = [];
  private readonly fields = new Map<string, Map<string, Map<string | undefined, EffectFormat>>>();
  private readonly amounts: number[] = [];
  private readonly formatIds: number[] = [];
  private readonly custom: CombatLogEffects[] = [];

  add(effect: CombatLogEffects) {
    const keys = Object.keys(effect);
    const field = keys[1];
    if (keys.length !== 2 || keys[0] !== 'source') return -this.custom.push(cloneDeep(effect));
    let amount: number | undefined;
    let buff: string | undefined;
    if (field === 'buffsCreated' || field === 'buffsConsumed' || field === 'buffsInflicted') {
      const counts = effect[field];
      if (counts) {
        const names = Object.keys(counts);
        if (names.length === 1) {
          buff = names[0];
          amount = counts[buff];
        }
      }
    } else if (
      field === 'damage' ||
      field === 'healing' ||
      field === 'barrier' ||
      field === 'temporaryHealth' ||
      field === 'toxicity'
    ) {
      amount = effect[field];
    }
    if (typeof amount !== 'number') return -this.custom.push(cloneDeep(effect));

    let sources = this.fields.get(field);
    if (!sources) this.fields.set(field, (sources = new Map()));
    const source = effect.source;
    let buffs = sources.get(source);
    if (!buffs) sources.set(source, (buffs = new Map()));
    let format = buffs.get(buff);
    if (!format) {
      format = {
        id: this.formats.length,
        latest: -1,
        read: (value) => ({ source, [field]: buff === undefined ? value : { [buff]: value } }),
      };
      this.formats.push(format);
      buffs.set(buff, format);
    }
    if (Object.is(this.amounts[format.latest], amount)) return format.latest;
    format.latest = this.amounts.push(amount) - 1;
    this.formatIds.push(format.id);
    return format.latest;
  }

  at(id: number | undefined) {
    if (id === undefined) return undefined;
    if (id < 0) return this.custom[~id];
    return this.formats[this.formatIds[id]].read(this.amounts[id]);
  }
}
