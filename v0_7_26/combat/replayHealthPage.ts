import { cloneDeep } from 'lodash';
import type {
  CombatEntitySnapshot,
  CombatPartyMemberSnapshot,
  CombatStateSnapshot,
} from '../types/combat';

type Party = CombatPartyMemberSnapshot[];

// Snapshot IDs are local to a 1024-row page. Zero denotes a missing field.
// A negative ID refers to a mod record that needs its original object shape.
export class ReplayHealthPage {
  private readonly states: number[] = [];
  private readonly actors: number[] = [];
  private readonly parties: number[] = [0];
  private readonly labels: (string | undefined)[] = [undefined];
  private customActors?: CombatPartyMemberSnapshot[];
  private customStates?: CombatStateSnapshot[];
  private previous?: CombatStateSnapshot;
  private previousId = 0;

  finishBatch() {
    this.previous = undefined;
    this.previousId = 0;
  }

  add(state: CombatStateSnapshot) {
    if (state === this.previous) return this.previousId;
    const prev = this.previous;
    const offset = (this.previousId - 1) * 4;
    const id = this.states.length / 4 + 1;
    const keys = Object.keys(state);
    let key = 0;
    if (
      (!state.player || keys[key++] === 'player') &&
      (!state.playerParty || keys[key++] === 'playerParty') &&
      (!state.enemy || keys[key++] === 'enemy') &&
      (!state.enemyParty || keys[key++] === 'enemyParty') &&
      key === keys.length
    ) {
      this.states.push(
        this.actorId(state.player, prev?.player, this.states[offset]),
        this.partyId(state.playerParty, prev?.playerParty, this.states[offset + 1]),
        this.actorId(state.enemy, prev?.enemy, this.states[offset + 2]),
        this.partyId(state.enemyParty, prev?.enemyParty, this.states[offset + 3]),
      );
      this.previousId = id;
    } else {
      this.previousId = -(this.customStates ??= []).push(cloneDeep(state));
    }
    this.previous = state;
    return this.previousId;
  }

  private actorId(
    actor: CombatPartyMemberSnapshot | undefined,
    previous: CombatEntitySnapshot | undefined,
    previousId: number | undefined,
  ) {
    if (!actor) return 0;
    if (actor === previous && previousId) return previousId;
    const keys = Object.keys(actor);
    const last = keys[3];
    if (
      keys[0] !== 'hp' ||
      keys[1] !== 'maxHp' ||
      keys[2] !== 'barrier' ||
      !(keys.length === 3 || (keys.length === 4 && (last === 'partyId' || last === 'stance')))
    ) {
      return -(this.customActors ??= []).push(cloneDeep(actor));
    }
    let label = -1;
    if (last) {
      const value = last === 'stance' ? actor.stance : actor.partyId;
      let index = this.labels.indexOf(value);
      if (index === -1) index = this.labels.push(value) - 1;
      label = index * 2 + Number(last === 'partyId');
    }
    this.actors.push(actor.hp, actor.maxHp, actor.barrier, label);
    return this.actors.length / 4;
  }

  private partyId(party: Party | undefined, previous: Party | undefined, previousId: number | undefined) {
    if (!party) return 0;
    if (party === previous && previousId) return previousId;
    const id = this.parties.length;
    this.parties.push(party.length);
    for (let i = 0; i < party.length; i++) {
      this.parties.push(
        this.actorId(party[i], previous?.[i], previousId ? this.parties[previousId + 1 + i] : 0),
      );
    }
    return id;
  }

  private actor(id: number): CombatPartyMemberSnapshot {
    if (id < 0) return this.customActors![-id - 1];
    const offset = (id - 1) * 4;
    const row: CombatPartyMemberSnapshot = {
      hp: this.actors[offset],
      maxHp: this.actors[offset + 1],
      barrier: this.actors[offset + 2],
    };
    const label = this.actors[offset + 3];
    if (label >= 0) {
      if (label & 1) row.partyId = this.labels[label >>> 1];
      else row.stance = this.labels[label >>> 1];
    }
    return row;
  }

  private party(id: number): Party {
    const result: Party = new Array(this.parties[id]);
    for (let i = 0; i < result.length; i++) {
      const actor = this.parties[id + 1 + i];
      if (actor) result[i] = this.actor(actor);
    }
    return result;
  }

  at(id: number): CombatStateSnapshot {
    if (id < 0) return this.customStates![-id - 1];
    const offset = (id - 1) * 4;
    const state: CombatStateSnapshot = {};
    if (this.states[offset]) state.player = this.actor(this.states[offset]);
    if (this.states[offset + 1]) state.playerParty = this.party(this.states[offset + 1]);
    if (this.states[offset + 2]) state.enemy = this.actor(this.states[offset + 2]);
    if (this.states[offset + 3]) state.enemyParty = this.party(this.states[offset + 3]);
    return state;
  }
}
