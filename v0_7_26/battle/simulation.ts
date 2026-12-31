import type {
  BattleArt,
  BattleArtCondition,
  BattleArtEffect,
  BattleBuff,
  BattleTarget,
  BattleStat,
  BattleTargetGroup,
  BattleTargetMetric,
  BattleTargetSelection,
  BattleGrantResourceEffect,
  BattleArtTargetting,
} from '../types/battleArt';
import type {
  BattleCreation,
  BattleEncounter,
  BattleFormation,
  BattlePosition,
  BattleRosterUnit,
  BattleSide,
  BattleStatistics,
  BattleUnitDefinition,
} from '../types/battle';
import { finisherQiRates, finisherKillQi, finisherApplicationQi } from './finisher';
import {
  getBattleArtResource,
  getBattleCastingTarget,
  getBattleTargetGroup,
  getBattleTargetRange,
  getBattleTargetting,
  getBattleTargetShape,
  getBattleEffectTargetting,
  getBattleFieldTargetting,
} from './targetting';
import type { Scaling } from '../types/stat';
import type { ActiveBattleTreasure } from '../types/battleTreasure';
import { battleTreasureArt, battleTreasureSlots, battleTreasurePosition } from './treasures';
import { readVar, readVarObject, type LazyScope, type VariableScope } from '../util/variableScope';
import { evaluateScaling } from '../util/evaluateScaling';
import { evalExpNoFloor, setExpressionRandomSource } from '../util/evalExpNoFloor';
import { flag } from '../util/flag';
import {
  BATTLE_RANGE,
  BATTLE_STEP,
  RECOVERY,
  UNIT_RADIUS,
  battlePressureTime,
  clamp,
  desperation,
  distance,
  emptyStatistics,
  isInShape,
  realmAttributes,
  reinforcementRate,
  splitDamage,
  validDeploymentSize,
} from './rules';
import type {
  ActiveBattleBuff,
  BattleActor,
  BattleCatalogue,
  BattleField,
  BattleTargetBatch,
  BattleResolvedShape,
  BattleSnapshot,
  EffectContext,
  ScheduledEffect,
  TimedEffect,
  BattleVisualEvent,
} from '../types/battleSimulation';

const numericScope = (values: Record<string, number>): LazyScope => {
  const flags = Object.fromEntries(
    Object.entries(values).map(([key, value]) => [flag(key), value]),
  );
  return {
    get: (key) => values[key] ?? flags[key] ?? 0,
    getObject: () => undefined,
  };
};
const slots: ('finisher' | 'utility' | 'special' | 'martial')[] = [
  'finisher',
  'utility',
  'special',
  'martial',
];
const EPSILON = 1e-6;
// Keep soft spacing within Touch range, beyond the hard collision footprint.
const UNIT_SPACING = 0.97;

export class BattleSimulation {
  readonly state: BattleSnapshot;
  private eventCount = 0;
  private actorIndices = new Map<number, number>();

  constructor(
    readonly catalogue: BattleCatalogue,
    snapshot: BattleSnapshot,
  ) {
    this.state = structuredClone(snapshot);
    if ((this.state.encounter.waves?.length ?? 0) === 0) {
      this.state.desperationStartTime ??= 0;
    } else if (this.state.waves.length >= (this.state.encounter.waves?.length ?? 0)) {
      this.state.desperationStartTime ??= this.time;
    }
  }

  /** Inspect initial attributes with the same treasure evaluation as deployment, without advancing time. */
  static previewDeployment(
    catalogue: BattleCatalogue,
    encounter: BattleEncounter,
    definition: BattleUnitDefinition,
    side: BattleSide,
    position: BattlePosition,
    formation: BattleFormation,
    rosterUnitId?: string,
  ): BattleSnapshot {
    const simulation = BattleSimulation.create(
      catalogue,
      { ...encounter, capacity: 0, enemies: [], waves: [] },
      [],
      { ...formation, units: [] },
      1,
    );
    const actor = simulation.addActor(definition, side, position);
    actor.rosterUnitId = rosterUnitId;
    return simulation.snapshot();
  }

  static create(
    catalogue: BattleCatalogue,
    encounter: BattleEncounter,
    roster: BattleRosterUnit[],
    formation: BattleFormation,
    seed: number,
  ): BattleSimulation {
    // A zero-capacity arena is used to preview individual actors.
    const emptyArena = encounter.capacity === 0 && formation.units.length === 0;
    if (!emptyArena && !validDeploymentSize(formation, encounter.capacity)) {
      throw new Error('Invalid deployment size');
    }
    const simulation = new BattleSimulation(catalogue, {
      version: 1,
      encounter,
      roster,
      formation,
      actors: [],
      treasures: battleTreasureSlots(catalogue.treasures, formation.treasures, encounter.treasures).map(slot => ({
        ...slot, progress: {}, nextTicks: (slot.definition.intervalEffects ?? []).map(pulse => pulse.start ?? pulse.interval),
      })),
      fields: [],
      effects: [],
      cohorts: [],
      visuals: [],
      tick: 0,
      remainder: 0,
      random: seed >>> 0 || 1,
      sequence: 0,
      waves: [],
      reinforcementTime: 0,
      desperationStartTime: (encounter.waves?.length ?? 0) === 0 ? 0 : undefined,
    });
    const deployed = new Set<string>();
    for (const placement of formation.units) {
      const entry = roster.find((unit) => unit.id === placement.rosterUnitId);
      if (!entry || entry.availability !== 'available' || deployed.has(entry.id))
        throw new Error('Unavailable unit');
      for (const [slot, art] of Object.entries(entry.unit.arts)) {
        if (
          !art ||
          art.type !== slot ||
          !entry.knownArts.includes(art.name) ||
          !entry.unlockedSlots.some((unlocked) => unlocked === slot)
        )
          throw new Error('Invalid battle art loadout');
      }
      if (!simulation.legalPlacement(placement.position, true))
        throw new Error('Invalid deployment position');
      deployed.add(entry.id);
      const actor = simulation.addActor(entry.unit, 'ally', placement.position);
      actor.rosterUnitId = entry.id;
    }
    simulation.addEnemies(encounter.enemies);
    return simulation;
  }

  get time(): number {
    return this.state.tick * BATTLE_STEP;
  }
  get pressureTime(): number {
    return battlePressureTime(
      this.time,
      this.state.encounter.waves?.length ?? 0,
      this.state.waves.length,
      this.state.desperationStartTime,
    );
  }
  snapshot(): BattleSnapshot {
    return structuredClone(this.state);
  }
  withdraw(): void {
    if (this.state.result) return;
    for (const unit of this.live()) if (unit.side === 'ally') this.defeat(unit);
    this.state.effects = [];
    this.state.fields = [];
    this.checkResult();
  }
  private id(): number {
    return ++this.state.sequence;
  }
  private actor(id: number): BattleActor | undefined {
    const index = this.actorIndices.get(id);
    const cached = index === undefined ? undefined : this.state.actors[index];
    if (cached?.id === id) return cached;
    // Reinforcements accumulate in the replay state even after defeat. Resolve
    // recurring references without scanning that entire history each time.
    const found = this.state.actors.findIndex((unit) => unit.id === id);
    if (found < 0) return;
    this.actorIndices.set(id, found);
    return this.state.actors[found];
  }
  private live(): BattleActor[] {
    return this.state.actors.filter((unit) => unit.hp > 0 && !unit.defeated);
  }
  private artStatistics(unit: BattleActor, art: BattleArt): BattleStatistics {
    unit.artStatistics ??= {};
    return (unit.artStatistics[art.name] ??= emptyStatistics());
  }
  /** A copied martial attack belongs to the ally whose art the reflection uses. */
  private reflectedArtOwner(unit: BattleActor, art: BattleArt): BattleActor | undefined {
    let source = unit;
    const seen = new Set([unit.id]);
    while (source.creation?.reflection?.copyMartial && source.reflectionOf !== undefined) {
      const original = this.actor(source.reflectionOf);
      if (
        !original ||
        seen.has(original.id) ||
        original.definition.arts.martial.name !== art.name
      )
        break;
      source = original;
      seen.add(source.id);
    }
    return source === unit ? undefined : source;
  }
  private recordStatistic(
    unit: BattleActor,
    art: BattleArt,
    metric: Exclude<keyof BattleStatistics, 'artUses'>,
    amount: number,
  ): void {
    const recipient = metric === 'damage' ? this.reflectedArtOwner(unit, art) ?? unit : unit;
    recipient.statistics[metric] += amount;
    if (amount > 0) this.artStatistics(recipient, art)[metric] += amount;
  }
  private addActor(
    definition: BattleUnitDefinition,
    side: BattleSide,
    position: BattlePosition,
  ): BattleActor {
    const martial = definition.arts.martial;
    if (!martial) throw new Error(`Unknown Martial: ${definition.arts.martial}`);
    const base = definition.stats ?? realmAttributes(definition.realm);
    const actor: BattleActor = {
      id: this.id(),
      definition: structuredClone(definition),
      side,
      school: martial.school,
      role: martial.role,
      position: { ...position },
      base: { ...base },
      speed: base.speed,
      hp: base.maxhp,
      maxhp: base.maxhp,
      power: base.power,
      barrier: 0,
      maxbarrier: base.maxbarrier,
      resources: {},
      variables: {},
      finisherQi: 0,
      maxFinisherQi: definition.arts.finisher?.finisher?.requiredQi ?? 0,
      hostileWounds: 0,
      chargeApplications: [],
      barrierSources: [],
      cooldowns: {},
      lifesavingUsed: false,
      statistics: emptyStatistics(),
      statuses: [],
      modifiers: [],
      nextAction: 0,
      stunUntil: 0,
      used: [],
      openingChecked: false,
      defeated: false,
      rebuildAt: {},
      excludedCharge: [],
      chargeWindow: { second: -1, amount: 0 },
      landedReleases: [],
    };
    this.state.actors.push(actor);
    this.refresh(actor);
    actor.hp = actor.maxhp;
    return actor;
  }

  private addEnemies(placements: BattleEncounter['enemies']): void {
    for (const placement of placements) {
      const definition = this.catalogue.enemies[placement.unit];
      if (!definition) throw new Error(`Unknown enemy: ${placement.unit}`);
      const position = this.openPosition(
        placement.position,
        undefined,
        point => this.state.encounter.enemyEntry !== 'farEdge' || point.x >= placement.position.x - 1.2,
        definition,
      );
      this.addActor(definition, 'enemy', position ?? placement.position);
    }
  }

  advance(seconds: number): void {
    if (!Number.isFinite(seconds) || seconds < 0) throw new Error('Invalid simulation duration');
    this.state.remainder += seconds;
    while (!this.state.result && this.state.remainder + EPSILON >= BATTLE_STEP) {
      this.state.remainder = Math.max(0, this.state.remainder - BATTLE_STEP);
      this.step();
    }
    if (this.state.result) this.state.remainder = 0;
  }

  private nearestEnemy(unit: BattleActor): BattleActor | undefined {
    let nearest: BattleActor | undefined;
    let nearestDistance = Infinity;
    for (const other of this.state.actors) {
      if (other.side === unit.side || other.hp <= 0 || other.defeated) continue;
      const length = distance(unit.position, other.position);
      if (length < nearestDistance) {
        nearest = other;
        nearestDistance = length;
      }
    }
    return nearest;
  }

  private values(unit: BattleActor, includeMovement = true): Record<string, number> {
    const values: Record<string, number> = {
      ...unit.variables,
      time: this.time,
      id: unit.id,
      hp: unit.hp,
      maxhp: unit.maxhp,
      power: unit.power,
      basePower: unit.base.power,
      barrier: unit.barrier,
      maxbarrier: unit.maxbarrier,
      speed: unit.speed,
      finisherQi: unit.finisherQi,
      maxFinisherQi: unit.maxFinisherQi,
      hasMartialResource: Number(getBattleArtResource(unit.definition.arts.martial) !== undefined),
      castRemaining: unit.cast ? Math.max(0, unit.cast.ends - this.time) : 0,
      stunRemaining: Math.max(0, unit.stunUntil - this.time),
      guardTargetId: unit.guardTarget ?? 0,
      negativeBuffStacks: this.opposingBuffStacks(unit, unit.side),
      positiveTimedBuffStacks: this.beneficialTimedBuffStacks(unit),
      isCreation: Number(!!unit.creation),
      ownerId: unit.ownerId ?? unit.id,
      side: unit.side === 'ally' ? 0 : 1,
    };
    if (unit.creation?.family) values[`creation_${flag(unit.creation.family)}`] = 1;
    for (const [name, resource] of Object.entries(unit.resources)) {
      values[name] = resource.stacks;
      values[flag(name)] = resource.stacks;
    }
    for (const status of unit.statuses) {
      const name = status.definition.name;
      values[name] = (values[name] ?? 0) + status.stacks;
      values[flag(name)] = values[name];
    }
    if (!includeMovement) return values;
    const nearest = this.nearestEnemy(unit);
    values.nearestEnemyDistance = nearest ? distance(unit.position, nearest.position) : 1000;
    values.canRetreat = Number(this.escapePosition(unit) !== undefined);
    values.canJump = Number(
      nearest !== undefined && this.landing(unit, nearest, false) !== undefined,
    );
    values.canFlank = Number(
      nearest !== undefined && this.landing(unit, nearest, true) !== undefined,
    );
    return values;
  }

  private scope(
    context: EffectContext,
    target?: BattleActor,
    overrides: Record<string, number> = {},
  ): LazyScope {
    const caster = this.actor(context.caster);
    const origin = this.actor(context.origin);
    const recipient = target ?? this.actor(context.target);
    // Most scalings only read captured Power or a single stat. Movement queries
    // must not run pathfinding for both participants on every numeric lookup.
    const readUnit = (unit: BattleActor | undefined) => {
      let basic: Record<string, number> | undefined;
      let movement: Record<string, number> | undefined;
      return (key: string): number | undefined => {
        if (!unit) return undefined;
        if (key === 'nearestEnemyDistance' || key === 'canRetreat' || key === 'canJump' || key === 'canFlank') {
          movement ??= {};
          if (movement[key] === undefined) {
            if (key === 'canRetreat') movement[key] = Number(this.escapePosition(unit) !== undefined);
            else {
              const nearest = this.nearestEnemy(unit);
              movement[key] = key === 'nearestEnemyDistance'
                ? nearest ? distance(unit.position, nearest.position) : 1000
                : Number(nearest !== undefined && this.landing(unit, nearest, key === 'canFlank') !== undefined);
            }
          }
          return movement[key];
        }
        basic ??= this.values(unit, false);
        return basic[key];
      };
    };
    const currentValue = readUnit(caster);
    const own = {
      ...context.values,
      consumed: context.consumed,
      stacks: context.stacks ?? 0,
      tick: context.tick ?? 0,
      age: context.age ?? 0,
      distance:
        origin && recipient ? distance(context.position ?? origin.position, recipient.position) : 0,
      ...overrides,
    };
    const targetValue = readUnit(recipient);
    const targetScope: LazyScope = {
      get: (key) => (key === 'sourceStatuses' ? undefined : (targetValue(key) ?? 0)),
      getObject: (key) =>
        key === 'sourceStatuses'
          ? numericScope(
              Object.fromEntries(
                (recipient?.statuses ?? [])
                  .filter((status) => status.caster === context.caster)
                  .map((status) => [status.definition.name, 1]),
              ),
            )
          : undefined,
    };
    return {
      get: (key) =>
        ['target', 'source', 'event', 'status', 'owned'].includes(key) ? undefined : own[key] ?? currentValue(key),
      getObject: (key) => {
        if (key === 'target') return targetScope;
        if (key === 'source') return numericScope(caster ? this.values(caster) : {});
        if (key === 'event') return numericScope(context.event);
        if (key === 'status')
          return numericScope(
            context.cohort
              ? (this.state.cohorts.find((cohort) => cohort.id === context.cohort)?.variables ??
                  context.statusValues ??
                  {})
              : (context.statusValues ?? {}),
          );
        if (key === 'owned')
          return numericScope(
            this.live().reduce<Record<string, number>>((counts, unit) => {
              if (unit.ownerId === context.caster && unit.creation) {
                const name = unit.creation.name;
                counts[name] = (counts[name] ?? 0) + 1;
              }
              return counts;
            }, {}),
          );
        return undefined;
      },
    };
  }

  private amount(value: Scaling, context: EffectContext, target?: BattleActor): number {
    const restore = setExpressionRandomSource(() => context.random);
    let result: number;
    try {
      result = evaluateScaling(value, this.scope(context, target), 1);
    } finally {
      restore();
    }
    if (!Number.isFinite(result)) throw new Error(`Non-finite scaling in ${context.art.name}`);
    return result;
  }

  private condition(
    condition: BattleArtCondition | undefined,
    context: EffectContext,
    target?: BattleActor,
  ): boolean {
    if (!condition) return true;
    if (condition.kind === 'condition') {
      const scope = this.scope(context, target);
      const paths: Record<string, number> = {};
      const expression = condition.condition.replace(
        /\b[a-zA-Z_]\w*(?:\.[a-zA-Z_]\w*){2,}\b/g,
        (path) => {
          let current: VariableScope | undefined = scope;
          const parts = path.split('.');
          for (const part of parts.slice(0, -1))
            current = current ? readVarObject(current, part) : undefined;
          const key = `battlePath${Object.keys(paths).length}`;
          paths[key] = current ? (readVar(current, parts[parts.length - 1]) ?? 0) : 0;
          return key;
        },
      );
      const restore = setExpressionRandomSource(() => context.random);
      try {
        return (
          evalExpNoFloor(expression, {
            get: (key) => paths[key] ?? scope.get(key),
            getObject: scope.getObject,
          }) !== 0
        );
      } finally {
        restore();
      }
    }
    const holder =
      condition.target === 'self' || !condition.target
        ? this.actor(context.caster)
        : (target ?? this.actor(context.target));
    const count = holder ? this.buffStacks(holder, condition.resource) : 0;
    return condition.mode === 'less'
      ? count < condition.amount
      : condition.mode === 'equal'
        ? count === condition.amount
        : count >= condition.amount;
  }

  private context(caster: BattleActor, art: BattleArt, target: BattleActor): EffectContext {
    return {
      caster: caster.id,
      origin: caster.id,
      target: target.id,
      art,
      release: 0,
      random: (Math.imul(this.state.random ^ caster.id, 2654435761) >>> 0) / 4294967296,
      consumed: 0,
      values: {},
      event: {},
      excludedCharge: [...caster.excludedCharge, ...(art.type === 'finisher' ? [caster.id] : [])],
      visited: [],
    };
  }

  private contributions(
    unit: BattleActor,
    stat: BattleStat,
    context?: EffectContext,
  ): { amount: number; context: EffectContext }[] {
    const ctx = context
      ? { ...context, caster: unit.id, values: {} }
      : this.context(unit, unit.definition.arts.martial, unit);
    const result: { amount: number; context: EffectContext }[] = [];
    const add = (amount: number, source: EffectContext) => {
      if (!amount) return;
      result.push({ amount, context: source });
    };
    for (const treasure of this.state.treasures ?? []) {
      const scaling = treasure.side === unit.side ? treasure.definition.stats?.[stat] : undefined;
      if (treasure.side === unit.side)
        for (const bonus of treasure.definition.conditionalStats ?? []) {
          const conditional = bonus.stats[stat];
          const source = { ...this.context(unit, battleTreasureArt(treasure.definition), this.actor(ctx.target) ?? unit), event: ctx.event };
          if (conditional && this.condition(bonus.condition, source, this.actor(ctx.target)))
            add(this.amount(conditional, source, unit), source);
        }
      if (scaling) {
        const source = { ...this.context(unit, battleTreasureArt(treasure.definition), unit), event: ctx.event };
        add(this.amount(scaling, source, unit), source);
      }
    }
    const buffs = (holder: BattleActor) => {
      const statsFor = (buff: BattleBuff) =>
        holder.id === unit.id
          ? buff.stats
          : buff.ownedStats?.family === unit.creation?.family
            ? buff.ownedStats?.stats
            : undefined;
      for (const [name, state] of Object.entries(holder.resources)) {
        if (state.stacks <= 0) continue;
        const buff = this.catalogue.buffs[name];
        if (!buff) continue;
        const scaling = statsFor(buff)?.[stat];
        if (scaling) {
          const source = {
            ...this.context(holder, holder.definition.arts.martial, unit),
            event: ctx.event,
            stacks: state.stacks,
          };
          const amount = this.amount(scaling, source, unit);
          // Shared exposure and empowerment keep source shares for contribution credit.
          const supplied = Object.values(state.sources ?? {});
          if (supplied.length) {
            for (const provider of supplied)
              add((amount * provider.stacks) / state.stacks, provider.context);
          } else add(amount, source);
        }
      }
      for (const status of holder.statuses) {
        if (status.stacks <= 0) continue;
        const source = {
          ...status.context,
          event: ctx.event,
          statusValues: status.variables,
          cohort: status.cohort,
          stacks: status.stacks,
        };
        const scaling =
          (holder.id === unit.id
            ? status.stats ?? statsFor(status.definition)
            : statsFor(status.definition))?.[stat];
        if (scaling) add(this.amount(scaling, source, unit), source);
      }
    };
    buffs(unit);
    if (unit.ownerId !== undefined) {
      const owner = this.actor(unit.ownerId);
      if (owner && !owner.defeated && owner.hp > 0) buffs(owner);
    }
    return result;
  }

  private bonus(unit: BattleActor, stat: BattleStat, context?: EffectContext): number {
    return this.contributions(unit, stat, context).reduce((sum, entry) => sum + entry.amount, 0);
  }

  private supportCredit(
    entries: { amount: number; context: EffectContext }[],
    amount: number,
    beneficiary: BattleActor,
    event: 'enhancement' | 'prevention',
  ): void {
    const positive = entries.filter((entry) => entry.amount > 0);
    const total = positive.reduce((sum, entry) => sum + entry.amount, 0);
    if (total <= 0 || amount <= 0) return;
    for (const entry of positive) {
      const source = this.actor(entry.context.caster);
      if (source && this.owner(source).id !== this.owner(beneficiary).id)
        this.charge(source, event, (amount * entry.amount) / total, entry.context);
    }
  }

  /** Current bonuses in the unit's default art context, without advancing the battle. */
  getStatBonuses(unitId: number): Record<BattleStat, number> | undefined {
    const unit = this.actor(unitId);
    if (!unit) return undefined;
    return {
      maxhp: this.bonus(unit, 'maxhp'),
      maxbarrier: this.bonus(unit, 'maxbarrier'),
      power: this.bonus(unit, 'power'),
      actionSpeed: this.bonus(unit, 'actionSpeed'),
      damageBoost: this.bonus(unit, 'damageBoost'),
      healingBoost: this.bonus(unit, 'healingBoost'),
      damageReduction: this.bonus(unit, 'damageReduction'),
      vulnerability: this.bonus(unit, 'vulnerability'),
      weakness: this.bonus(unit, 'weakness'),
      movementSpeed: this.bonus(unit, 'movementSpeed'),
      martialResourceGain: this.bonus(unit, 'martialResourceGain'),
    };
  }

  private actionSpeedMultiplier(unit: BattleActor): number {
    return Math.max(0.1, 1 + this.bonus(unit, 'actionSpeed') / 100);
  }

  private refresh(unit: BattleActor): void {
    // Stat Scaling reads the unmodified baseline while deriving flat modifiers.
    unit.power = unit.base.power;
    unit.maxhp = unit.base.maxhp;
    unit.maxbarrier = unit.base.maxbarrier;
    unit.speed = unit.base.speed;
    const power = this.bonus(unit, 'power'),
      maxhp = this.bonus(unit, 'maxhp'),
      maxbarrier = this.bonus(unit, 'maxbarrier'),
      actionSpeed = this.actionSpeedMultiplier(unit),
      movementSpeed = Math.max(0, 1 + this.bonus(unit, 'movementSpeed') / 100);
    unit.power = Math.max(0, unit.base.power + power);
    unit.maxhp = Math.max(1, unit.base.maxhp + maxhp);
    unit.maxbarrier = Math.max(0, unit.base.maxbarrier + maxbarrier);
    unit.speed = Math.max(0, unit.base.speed * actionSpeed * movementSpeed);
    unit.hp = Math.min(unit.hp, unit.maxhp);
    unit.barrier = Math.min(unit.barrier, unit.maxbarrier);
  }

  private candidates(
    caster: BattleActor,
    target: BattleTarget,
    context: EffectContext,
  ): BattleActor[] {
    if (target === 'self') return [this.actor(context.origin) ?? caster];
    if (target === 'source') return [caster];
    if (target === 'attacker') {
      const attacker = this.actor(context.event.attacker);
      return attacker && attacker.hp > 0 && attacker.side !== caster.side ? [attacker] : [];
    }
    if (target === 'victim') {
      const victim = this.actor(context.event.victim);
      return victim && victim.hp > 0 ? [victim] : [];
    }
    if (target === 'reflected') {
      const originalId = this.actor(context.origin)?.reflectionOf;
      const original = originalId === undefined ? undefined : this.actor(originalId);
      return original && original.hp > 0 ? [original] : [];
    }
    if (target === 'guarded') {
      const guard = this.actor(context.origin)?.guardTarget;
      const unit = guard ? this.actor(guard) : undefined;
      return unit && unit.hp > 0 ? [unit] : [];
    }
    if (target === 'linked')
      return this.live().filter((unit) =>
        this.state.cohorts
          .find((cohort) => cohort.id === context.cohort)
          ?.members.includes(unit.id),
      );
    return this.live().filter((unit) =>
      target === 'enemy'
        ? unit.side !== caster.side
        : target === 'owned'
          ? unit.ownerId === caster.id
          : unit.side === caster.side &&
            unit.creation?.targetableByAllies !== false &&
            (target !== 'ally' || unit.id !== caster.id),
    );
  }

  private rank(
    candidates: BattleActor[],
    caster: BattleActor,
    selection: BattleTargetSelection = 'closest',
  ): BattleActor[] {
    const criteria = selection;
    const metric = (unit: BattleActor, value: BattleTargetMetric): number => {
      if (typeof value !== 'string') return this.buffStacks(unit, value.resource);
      switch (value) {
        case 'basePower': return unit.base.power;
        case 'positiveTimedBuffStacks': return this.beneficialTimedBuffStacks(unit);
        case 'health':
          return unit.hp;
        case 'healthPercent':
          return unit.hp / unit.maxhp;
        case 'maxHealth':
          return unit.maxhp;
        case 'missingHealth':
          return unit.maxhp - unit.hp;
        case 'missingHealthPercent':
          return 1 - unit.hp / unit.maxhp;
        case 'barrier':
          return unit.barrier;
        case 'barrierPercent':
          return unit.maxbarrier ? unit.barrier / unit.maxbarrier : 1;
        case 'maxBarrier':
          return unit.maxbarrier;
        case 'missingBarrier':
          return unit.maxbarrier - unit.barrier;
        case 'missingBarrierPercent':
          return unit.maxbarrier ? 1 - unit.barrier / unit.maxbarrier : 0;
        case 'power':
          return unit.power;
        case 'actionSpeed':
          return this.actionSpeedMultiplier(unit);
        case 'enemyDistance':
          return Math.min(1000, ...this.live().filter(other => other.side !== unit.side)
            .map(other => distance(unit.position, other.position)));
        case 'martialOutput': {
          const martial = unit.definition.arts.martial;
          const context = this.context(unit, martial, unit);
          return martial.effects.reduce((sum, effect) => sum + (effect.kind === 'damage'
            ? this.amount(effect.amount, context, unit) * (effect.hits ? this.amount(effect.hits, context, unit) : 1)
            : 0), 0) * this.actionSpeedMultiplier(unit) / Math.max(1, martial.castTime + RECOVERY);
        }
        case 'finisherQi':
          return unit.finisherQi;
        case 'finisherQiPercent':
          return unit.maxFinisherQi ? unit.finisherQi / unit.maxFinisherQi : 1;
        case 'resources':
          return Object.values(unit.resources).reduce((sum, resource) => sum + resource.stacks, 0);
        case 'movementSpeed':
          return unit.speed;
      }
    };
    const score = (unit: BattleActor): number => {
      if (typeof criteria !== 'string')
        return criteria.lowest !== undefined
          ? metric(unit, criteria.lowest)
          : -metric(unit, criteria.highest);
      switch (criteria) {
        case 'random':
          return (Math.imul(unit.id ^ this.state.random, 2654435761) >>> 0) % 1000000;
        case 'backline':
          return caster.side === 'ally' ? -unit.position.x : unit.position.x;
        case 'frontline':
          return unit.side === 'ally' ? -unit.position.x : unit.position.x;
        case 'preparing':
          return unit.cast ? -Math.max(EPSILON, unit.cast.ends - this.time) : 0;
        case 'marked':
          return unit.id === caster.markedEnemy ? -1 : 0;
        case 'furthest':
          return -distance(caster.position, unit.position);
        default:
          return distance(caster.position, unit.position);
      }
    };
    return [...candidates].sort(
      (a, b) =>
        score(a) - score(b) ||
        distance(caster.position, a.position) - distance(caster.position, b.position) ||
        a.id - b.id,
    );
  }

  private affordable(
    unit: BattleActor,
    art: BattleArt,
    target: BattleActor,
    context: EffectContext,
  ): boolean {
    if (art.finisher && unit.finisherQi + EPSILON < art.finisher.requiredQi) return false;
    if ((art.barrierCost ? this.amount(art.barrierCost, context, target) : 0) > unit.barrier)
      return false;
    for (const requirement of art.requirements ?? []) {
      const holder = requirement.target && requirement.target !== 'self' ? target : unit;
      if (this.buffStacks(holder, requirement.resource) < requirement.amount) return false;
    }
    const payments = new Map<string, number>();
    for (const cost of art.costs ?? []) {
      const holder = cost.target && cost.target !== 'self' ? target : unit;
      const key = `${holder.id}:${cost.resource}`;
      const amount =
        Math.max(0, Math.floor(this.amount(cost.amount, context, target))) + (payments.get(key) ?? 0);
      if (this.buffStacks(holder, cost.resource) + EPSILON < amount) return false;
      payments.set(key, amount);
    }
    return true;
  }

  private select(unit: BattleActor, art: BattleArt, inRange: boolean, ignoreCooldown = false): BattleActor | undefined {
    if (
      (!ignoreCooldown && (unit.cooldowns[art.name] ?? 0) > this.time + EPSILON) ||
      (art.oncePerBattle && unit.used.includes(art.name))
    )
      return;
    if (art.type === 'lifesaving' && (unit.lifesavingUsed || unit.hp >= unit.maxhp * 0.3)) return;
    const context = this.context(unit, art, unit);
    const targetting = getBattleTargetting(art);
    const pursueFlank =
      targetting.target !== 'self' &&
      (targetting.type === undefined || targetting.type === 'individual') &&
      (targetting.selection === 'backline' || targetting.selection === 'furthest') &&
      art.effects.some(
        (effect) => effect.kind === 'move' &&
          (effect.mode === 'jumpToEnemy' || effect.mode === 'flank'),
      );
    const contextFor = (target: BattleActor): EffectContext => {
      const reach = BATTLE_RANGE[getBattleTargetRange(targetting)];
      const length = distance(unit.position, target.position);
      const ratio = length > 0 ? Math.min(1, (reach * 0.95) / length) : 0;
      return {
        ...context,
        target: target.id,
        approachPosition: inRange
          ? undefined
          : {
              x: target.position.x + (unit.position.x - target.position.x) * ratio,
              y: target.position.y + (unit.position.y - target.position.y) * ratio,
            },
      };
    };
    const ranked = this.rank(
      this.candidates(unit, getBattleCastingTarget(art), context).filter((target) => {
        if (
          (!targetting.type || targetting.type === 'individual') &&
          ((targetting.creation && target.creation?.name !== targetting.creation.name) ||
            (targetting.family && target.creation?.family !== targetting.family) ||
            (target.side !== unit.side && target.creation?.targetableIndividually === false))
        ) return false;
        const ctx = contextFor(target);
        if (
          inRange && !pursueFlank &&
          distance(unit.position, target.position) >
            BATTLE_RANGE[getBattleTargetRange(targetting)] + EPSILON
        )
          return false;
        return (
          ((targetting.type && targetting.type !== 'individual') ||
            this.condition(targetting.condition, ctx, target)) &&
          this.condition(art.condition, ctx, target) &&
          this.affordable(unit, art, target, ctx)
        );
      }),
      unit,
      targetting.target !== 'self' &&
        (targetting.type === undefined || targetting.type === 'individual')
        ? targetting.selection
        : 'closest',
    );
    // A continuous guard must keep its preferred ally instead of skipping an
    // already protected ally and accumulating protection on everyone else.
    const continuousGuard =
      (targetting.type === undefined || targetting.type === 'individual') &&
      targetting.target !== 'self' &&
      targetting.count === 1 &&
      art.effects.some(
        (effect) =>
          effect.kind === 'intercept' && effect.interceptor === 'caster' && !effect.duration,
      );
    return (continuousGuard || pursueFlank ? ranked.slice(0, 1) : ranked).find((target) =>
      (!inRange || distance(unit.position, target.position) <=
        BATTLE_RANGE[getBattleTargetRange(targetting)] + EPSILON) &&
      art.effects.some((effect) => this.useful(effect, contextFor(target), target)),
    );
  }

  private targetGroup(context: EffectContext, name?: string): BattleTargetGroup {
    return getBattleTargetGroup(
      context.targetting ? { ...context.art, targetting: context.targetting } : context.art,
      name,
    );
  }

  private fieldShape(field: BattleField): BattleResolvedShape | undefined {
    if (!field.shape) return undefined;
    const growth =
      (field.effect.growth?.radiusPerSecond ?? 0) *
      Math.max(0, this.time - (field.starts ?? this.time));
    return field.shape.kind === 'line'
      ? { ...field.shape, length: field.shape.length + growth }
      : { ...field.shape, radius: field.shape.radius + growth };
  }

  private selectTargetBatches(
    group: BattleTargetGroup,
    context: EffectContext,
    anchors?: BattleActor[],
    excluded: readonly number[] = [],
  ): BattleTargetBatch[] {
    const caster = this.actor(context.caster);
    const source = this.actor(context.origin);
    if (!caster || !source) return [];
    const primary =
      anchors ??
      this.targetBatches(context).flatMap((batch) =>
        batch.targets.flatMap((id) => {
          const unit = this.actor(id);
          return unit ? [unit] : [];
        }),
      );
    const selected = primary.length ? primary : [this.actor(context.target) ?? source];
    const groupOrigin = group.origin;
    const origins =
      groupOrigin === 'selectedSummon'
        ? selected.filter((unit) => unit.ownerId === caster.id && unit.hp > 0)
        : typeof groupOrigin === 'object'
          ? this.live().filter(
              (unit) => unit.ownerId === caster.id && unit.creation?.family === groupOrigin.owned,
            )
          : [source];
    return origins.flatMap((origin) => {
      const position =
        group.origin !== undefined
          ? origin.position
          : (context.approachPosition ?? context.position ?? origin.position);
      const ctx =
        group.origin !== undefined
          ? {
              ...context,
              origin: origin.id,
              target: origin.id,
              position: undefined,
            }
          : context;
      const eligible = this.candidates(caster, group.target, ctx).filter(
        (unit) =>
          !excluded.includes(unit.id) &&
          !((!group.type || group.type === 'individual') && group.target === 'enemy' &&
            unit.creation?.targetableIndividually === false) &&
          (!group.creation || unit.creation?.name === group.creation.name) &&
          (!group.family || unit.creation?.family === group.family) &&
          (!group.school ||
            unit.definition.primarySchool === group.school ||
            unit.definition.secondarySchool === group.school) &&
          (!group.excludeSelected || !selected.some((target) => unit.id === target.id)) &&
          (!group.withinField ||
            this.state.fields.some((field) => {
              const shape = this.fieldShape(field);
              return (
                field.context.caster === caster.id &&
                field.effect.identity === group.withinField &&
                shape &&
                isInShape(unit.position, field.position, field.direction, shape)
              );
            }) ||
            (context.fieldPreview?.identity === group.withinField &&
              isInShape(
                unit.position,
                context.fieldPreview.position,
                context.fieldPreview.direction,
                context.fieldPreview.shape,
              ))) &&
          this.condition(group.condition, { ...ctx, target: unit.id }, unit),
      );
      if (group.target === 'self' || group.type === 'all')
        return [
          {
            targets: eligible.map((unit) => unit.id),
            origin: origin.id,
            anchor: origin.id,
          },
        ];
      if (group.type === undefined || group.type === 'individual') {
        const inRange = eligible.filter(
          (unit) =>
            group.ignoreRange === true || (context.treasure !== undefined && group.ignoreRange !== false) ||
            unit.id === origin.id ||
            group.target === 'source' ||
            group.target === 'reflected' ||
            group.target === 'attacker' ||
            group.target === 'victim' ||
            group.target === 'linked' ||
            unit.id === anchors?.[0]?.id ||
            distance(position, unit.position) <= BATTLE_RANGE[group.range] + EPSILON,
        );
        const ordered = this.rank(inRange, origin, group.selection);
        const anchor = anchors?.[0];
        if (anchor && ordered.includes(anchor)) {
          ordered.splice(ordered.indexOf(anchor), 1);
          ordered.unshift(anchor);
        }
        return [
          {
            targets: ordered.slice(0, Math.max(0, Math.floor(group.count))).map((unit) => unit.id),
            origin: origin.id,
            anchor: anchor?.id ?? context.target,
          },
        ];
      }
      if (!('center' in group)) return [];
      const area = getBattleTargetShape(group);
      if (!area) return [];
      const field =
        context.field === undefined
          ? undefined
          : this.state.fields.find((entry) => entry.id === context.field);
      const growth = (field?.effect.growth?.radiusPerSecond ?? 0) * (context.age ?? 0);
      const shape =
        area.kind === 'line'
          ? { ...area, length: area.length + growth }
          : { ...area, radius: area.radius + growth };
      const centers =
        group.center === 'target' ? selected : [group.center === 'self' ? caster : origin];
      return centers.map((center) => {
        const point =
          group.center === 'self' && context.approachPosition
            ? context.approachPosition
            : group.center === 'source'
              ? position
              : context.position && group.center === 'target'
                ? context.position
                : center.position;
        const facing = selected[0]?.position ?? point;
        const direction =
          group.center === 'target'
            ? {
                x: point.x + point.x - position.x,
                y: point.y + point.y - position.y,
              }
            : facing;
        const targets = eligible.filter((unit) =>
          isInShape(unit.position, point, shape.kind === 'circle' ? point : direction, shape),
        );
        return {
          targets: targets.map((unit) => unit.id),
          origin: origin.id,
          anchor: center.id,
          position: { ...point },
        };
      });
    });
  }

  private targetBatches(context: EffectContext, name?: string): BattleTargetBatch[] {
    const cache = (context.targetGroups ??= { named: {} });
    const saved = name === undefined ? cache.primary : cache.named[name];
    if (saved) return saved;
    const group = this.targetGroup(context, name);
    const anchor = this.actor(context.target);
    const batches = this.selectTargetBatches(
      group,
      context,
      name === undefined && context.treasure ? [] : name === undefined && anchor ? [anchor] : undefined,
    );
    if (name === undefined) cache.primary = batches;
    else cache.named[name] = batches;
    return batches;
  }

  private retarget(context: EffectContext, target: BattleActor): EffectContext {
    const named = Object.fromEntries(
      Object.entries(context.targetGroups?.named ?? {}).filter(([name]) => {
        const group = this.targetGroup(context, name);
        return (
          group.origin !== 'selectedSummon' && (!('center' in group) || group.center !== 'target')
        );
      }),
    );
    const updated = { ...context, target: target.id, targetGroups: { named } };
    this.targetBatches(updated);
    return updated;
  }

  private useful(effect: BattleArtEffect, context: EffectContext, selected: BattleActor): boolean {
    const caster = this.actor(context.caster);
    if (!caster) return false;
    const recipients = this.recipients(effect, context, selected);
    if ((effect.kind === 'heal' || effect.kind === 'barrier') && this.amount(effect.amount, context, selected) <= 0) return false;
    if (effect.resourceCost && this.buffStacks(caster, effect.resourceCost.resource) < Math.floor(this.amount(effect.resourceCost.amount, context, selected))) return false;
    if (effect.kind === 'sequence') return recipients.some(target => effect.effects.some(child =>
      this.useful(child, this.selectedEffectContext(context, target, effect.asCaster), target)));
    if (effect.kind === 'grantResource') return recipients.some(target =>
      this.amount(effect.amount, context, target) > 0 &&
      (effect.queue !== undefined || this.resourceGrantAllowance(effect, context, target, false) > EPSILON));
    if (effect.kind === 'copyBuff') {
      const source = this.recipients({ kind: 'command', targetting: effect.from }, context, selected)[0];
      const stacks = source ? this.buffStacks(source, effect.buff.name) : 0;
      return stacks > 0 && recipients.some(target =>
        target.side !== caster.side && target.id !== source?.id &&
        this.buffStacks(target, effect.buff.name) < stacks,
      );
    }
    if (effect.kind === 'transferHealth') {
      const allies = this.recipients({ kind: 'command', targetting: effect.to }, context, selected);
      return desperation(this.pressureTime).restoration > 0 && recipients.some(enemy =>
        enemy.side !== caster.side && allies.some(ally =>
          ally.side === caster.side && ally.hp < ally.maxhp &&
          enemy.hp / enemy.maxhp > ally.hp / ally.maxhp + EPSILON,
        ),
      );
    }
    if (effect.kind === 'equalizeHealth') {
      const partners = this.recipients({ kind: 'command', targetting: effect.with }, context, selected);
      return recipients.some(target => target.side !== caster.side && partners.some(partner =>
        partner.side === target.side && partner.id !== target.id &&
        Math.abs(partner.hp / partner.maxhp - target.hp / target.maxhp) > 0.01,
      ));
    }
    if (effect.kind === 'consumeSummon') {
      const creations = recipients.filter(unit => unit.ownerId === caster.id && unit.creation);
      if (creations.length < effect.minimum) return false;
      if (effect.replacement && this.live().filter(unit =>
        unit.ownerId === caster.id && unit.creation?.name === effect.replacement?.unit.name,
      ).length >= effect.replacement.maxActive) return false;
      return !effect.effects?.length || creations.some(unit => effect.effects?.some(entry =>
        this.useful(entry, { ...context, origin: unit.id, target: unit.id, targetGroups: undefined }, unit),
      ));
    }
    return recipients.some((target) => {
      if (effect.kind === 'field') {
        const key = `${context.caster}:${effect.identity ?? context.art.name}:${effect.identity ? '' : JSON.stringify(effect)}`;
        if (
          this.state.fields.some(
            (field) => field.key === key && (field.expires ?? Infinity) >= this.time,
          )
        )
          return false;
        const targetting = getBattleFieldTargetting(effect);
        const shape = getBattleTargetShape(targetting);
        const fieldPreview =
          shape && effect.identity
            ? {
                identity: effect.identity,
                shape,
                position: target.position,
                direction: target.position,
              }
            : undefined;
        return effect.effects.some((entry) =>
          this.useful(
            entry,
            {
              ...context,
              targetting,
              targetGroups: undefined,
              approachPosition: undefined,
              position: target.position,
              fieldPreview,
            },
            target,
          ),
        );
      }
      if (effect.kind === 'intercept') {
        const interceptor =
          effect.interceptor === 'caster'
            ? caster
            : effect.interceptor === 'selected'
              ? this.recipients({ kind: 'command', targetting: effect.interceptorTargetting }, context, selected)[0]
            : this.live().find(
                (unit) =>
                  unit.ownerId === caster.id &&
                  (!effect.interceptorFamily || unit.creation?.family === effect.interceptorFamily),
              );
        return Boolean(
          interceptor &&
          interceptor.id !== target.id &&
          (effect.interceptor === 'selected' || this.live().some(
            (enemy) =>
              enemy.side !== target.side &&
              (enemy.cast?.context.target === target.id ||
                distance(enemy.position, target.position) <= 3),
          )) &&
          !target.modifiers.some(
            (modifier) =>
              modifier.kind === 'intercept' &&
              (modifier.interceptor === interceptor.id ||
                (effect.interceptor === 'selected' && this.actor(modifier.interceptor)?.side !== target.side)) &&
              (this.actor(modifier.interceptor)?.hp ?? 0) > 0 &&
              (modifier.budgetKey ? (this.state.interceptBudgets?.[modifier.budgetKey] ?? 0) : (modifier.budget ?? Infinity)) > 0 &&
              modifier.expires > this.time + 1 &&
              modifier.percent >= this.amount(effect.percent, context, target),
          ),
        );
      }
      if (effect.kind === 'heal')
        return (target.hp < target.maxhp || (effect.overhealBarrier === true && target.barrier < target.maxbarrier)) && desperation(this.pressureTime).restoration > 0;
      if (effect.kind === 'command')
        return target.ownerId === caster.id && !!target.creation && target.stunUntil <= this.time &&
          !!this.select(target, target.definition.arts.martial, true, true);
      if (effect.kind === 'barrier')
        return target.barrier < target.maxbarrier && desperation(this.pressureTime).restoration > 0;
      if (effect.kind === 'transferBarrier')
        return (
          target.side !== caster.side && target.barrier > 0 &&
          this.recipients(
            { kind: 'barrier', targetting: effect.to, amount: effect.amount }, context, selected,
          ).some((ally) => ally.side === caster.side && ally.barrier < ally.maxbarrier)
        );
      if (effect.kind === 'detonateBuff') return target.side !== caster.side;
      if (effect.kind === 'finisherQi')
        return target.maxFinisherQi > 0 && (!effect.transfer || caster.finisherQi > 0);
      if (effect.kind === 'summon')
        return (
          caster.hp > 0 &&
          this.live().filter(
            (unit) => unit.ownerId === caster.id && unit.creation?.name === effect.unit.name,
          ).length < effect.maxActive &&
          this.creationFamily(caster, effect.unit).length < (effect.unit.familyLimit ?? Infinity) &&
          (effect.ignoreRebuild || (caster.rebuildAt[effect.unit.name] ?? 0) <= this.time)
        );
      if (effect.kind === 'upgradeSummon') return target.ownerId === caster.id && !!target.creation;
      if (effect.kind === 'markTarget')
        return target.side !== caster.side && caster.markedEnemy !== target.id;
      if (effect.kind === 'stun')
        return target.stunUntil <= this.time && this.amount(effect.duration, context, target) > 0;
      if (effect.kind === 'cleanse') return effect.mode === 'beneficialTimed'
        ? this.beneficialTimedBuffStacks(target) > 0 : this.opposingBuffStacks(target, caster.side) > 0;
      if (effect.kind === 'createBuff' && effect.buff.canStack && effect.buff.maxStacks)
        return this.buffStacks(target, effect.buff.name) + EPSILON < this.amount(
          effect.buff.maxStacks, { ...context, caster: target.id, values: this.values(target) }, target,
        );
      if (effect.kind === 'createBuff' && !effect.buff.canStack) {
        const buff = effect.buff;
        if (buff.stats && !buff.triggeredEffects?.length && !buff.intervalEffects?.length &&
          !Object.values(buff.stats).some(scaling => this.amount(scaling, context, target) !== 0)) return false;
        return !target.statuses.some(
          (status) =>
            status.definition.name === buff.name &&
            (buff.unique || status.caster === caster.id) &&
            (status.expires === undefined || status.expires > this.time + 1),
        );
      }
      if (effect.kind === 'move' && effect.mode === 'shiftField')
        return this.state.fields.some(
          (field) =>
            field.context.caster === caster.id &&
            field.effect.identity === effect.field &&
            distance(field.position, target.position) > 0.5,
        );
      if (effect.kind === 'move')
        return this.movementDestination(effect, context, target) !== undefined;
      return true;
    });
  }

  private validRecipient(
    effect: BattleArtEffect,
    context: EffectContext,
    unit: BattleActor,
  ): boolean {
    return (
      (unit.hp > 0 ||
        (effect.kind === 'createBuff' &&
          !effect.buff.canStack &&
          context.art.type === 'lifesaving') ||
        (unit.id === context.origin && effect.kind === 'removeStatus')) &&
      this.condition(effect.condition, { ...context, target: unit.id }, unit) &&
      (!effect.maxPerRecipient ||
        context.field === undefined ||
        (this.state.fields.find((field) => field.id === context.field)?.recipientTotals?.[
          unit.id
        ] ?? 0) < this.amount(effect.maxPerRecipient, context, unit)) &&
      (effect.kind !== 'heal' ||
        ((unit.hp < unit.maxhp || (effect.overhealBarrier === true && unit.barrier < unit.maxbarrier)) && desperation(this.pressureTime).restoration > 0)) &&
      (effect.kind !== 'barrier' ||
        (unit.barrier < unit.maxbarrier && desperation(this.pressureTime).restoration > 0))
    );
  }

  private recipients(
    effect: BattleArtEffect,
    context: EffectContext,
    selected?: BattleActor,
  ): BattleActor[] {
    if (selected && !context.targetGroups) context = { ...context, target: selected.id };
    if (effect.recipientCooldown) {
      const name = getBattleEffectTargetting(effect);
      const excluded = this.state.actors.filter(unit => (unit.cooldowns[this.recipientCooldownKey(effect, context)] ?? 0) > this.time + EPSILON).map(unit => unit.id);
      const group = this.targetGroup(context, name);
      const anchor = this.actor(context.target);
      const batches = this.selectTargetBatches(group, context, name === undefined ? context.treasure ? [] : anchor ? [anchor] : [] : undefined, excluded);
      const cache = context.targetGroups ??= { named: {} };
      if (name === undefined) cache.primary = batches;
      else cache.named[name] = batches;
    }
    return this.targetBatches(context, getBattleEffectTargetting(effect)).flatMap((batch) =>
      batch.targets.flatMap((id) => {
        const unit = this.actor(id);
        return unit && this.validRecipient(effect, context, unit) ? [unit] : [];
      }),
    );
  }

  private start(unit: BattleActor, art: BattleArt, target: BattleActor): void {
    const context = this.context(unit, art, target);
    context.release = this.id();
    context.targetGroups = { named: {} };
    this.targetBatches(context);
    for (const [name, group] of Object.entries(art.targetting.named ?? {}))
      if (typeof group.origin !== 'object') this.targetBatches(context, name);
    const payments = (art.costs ?? []).map((cost) => ({
      holder: cost.target && cost.target !== 'self' ? target : unit,
      resource: cost.resource,
      paid: Math.max(0, Math.floor(this.amount(cost.amount, context, target))),
    }));
    const barrierCost = art.barrierCost
      ? Math.max(0, this.amount(art.barrierCost, context, target))
      : 0;
    for (const payment of payments) {
      this.consumeBuffStacks(payment.holder, payment.resource, payment.paid);
      context.consumed += payment.paid;
    }
    context.event.martialResourceSpent = payments
      .filter(payment => payment.resource === getBattleArtResource(unit.definition.arts.martial))
      .reduce((sum, payment) => sum + payment.paid, 0);
    this.recordStatistic(unit, art, 'resourcesSpent', context.consumed);
    context.event.schoolResourceSpent = context.consumed;
    if (art.finisher) unit.finisherQi -= art.finisher.requiredQi;
    unit.barrier -= barrierCost;
    unit.cooldowns[art.name] = this.time + art.cooldown;
    if (art.oncePerBattle) unit.used.push(art.name);
    if (art.type === 'lifesaving') unit.lifesavingUsed = true;
    const castTime =
      art.type === 'lifesaving' ? 0 : art.castTime / this.actionSpeedMultiplier(unit);
    unit.cast = { context, starts: this.time, ends: this.time + castTime };
    unit.approach = undefined;
    this.state.random = (Math.imul(this.state.random, 1664525) + 1013904223) >>> 0;

    if (art.type !== 'lifesaving') this.lifesaving(unit);
    if (unit.cast?.context.release === context.release && castTime === 0) this.release(unit);
  }

  private release(unit: BattleActor): void {
    const cast = unit.cast;
    if (!cast) return;
    unit.cast = undefined;
    const art = cast.context.art;
    const targetting = getBattleTargetting(art);
    let target = this.actor(cast.context.target);
    if (art.tracking === 'reacquire' && (!target || target.hp <= 0))
      target = this.rank(
        this.candidates(unit, getBattleCastingTarget(art), cast.context),
        unit,
        targetting.target !== 'self' &&
          (targetting.type === undefined || targetting.type === 'individual')
          ? targetting.selection
          : 'closest',
      )[0];
    const releasedContext =
      target && target.id !== cast.context.target
        ? this.retarget(cast.context, target)
        : cast.context;
    const context: EffectContext = {
      ...releasedContext,
      target: target?.id ?? cast.context.target,
      values: this.values(unit),
      event: {
        ...releasedContext.event,
        hostile: Number(target?.side !== unit.side),
      },
    };
    if (art.tracking === 'location') context.position = { ...(target?.position ?? unit.position) };
    context.values.releasedDamageBoost = this.bonus(unit, 'damageBoost', {
      ...context,
      event: { ...context.event, hostile: 1 },
    });
    context.values.releasedHealingBoost = this.bonus(unit, 'healingBoost', context);
    context.damageSources = this.contributions(unit, 'damageBoost', {
      ...context,
      event: { ...context.event, hostile: 1 },
    }).map((entry) => ({
      amount: entry.amount,
      context: { ...entry.context, damageSources: undefined },
    }));
    const actionSpeed = this.actionSpeedMultiplier(unit);
    unit.nextAction = this.time + RECOVERY / actionSpeed;
    if (art.type === 'martial')
      unit.nextAction = Math.max(unit.nextAction, cast.starts + 1 / actionSpeed);
    unit.statistics.artUses[art.name] = (unit.statistics.artUses[art.name] ?? 0) + 1;
    const artStatistics = this.artStatistics(unit, art);
    artStatistics.artUses[art.name] = (artStatistics.artUses[art.name] ?? 0) + 1;
    this.visual('release', context, target ?? unit);
    this.effects(art.effects, context);
    if (art.type === 'martial') {
      this.emit(unit, 'martialReleased', context);
      this.reflectionResource(unit, 'martialReleased', context);
    }
    if (art.type === 'special') this.emit(unit, 'specialsReleased', context);
    if (art.type === 'finisher') this.emit(unit, 'finisherReleased', context);
    if (targetting.target === 'enemy') this.emit(unit, 'attackReleased', context);
  }

  private lifesaving(unit: BattleActor, force = false): void {
    if (unit.lifesavingUsed || unit.hp >= unit.maxhp * 0.3) return;
    const art = unit.definition.arts.lifesaving;
    if (!art) return;
    const target = force ? unit : this.select(unit, art, true);
    if (target) {
      unit.cast = undefined;
      this.start(unit, art, target);
    }
  }

  private owner(unit: BattleActor): BattleActor {
    let result = unit;
    while (result.ownerId !== undefined) {
      const parent = this.actor(result.ownerId);
      if (!parent) break;
      result = parent;
    }
    return result;
  }

  private grantQi(unit: BattleActor, amount: number, context: EffectContext): void {
    if (context.treasure && this.state.treasures?.some(treasure =>
      treasure.side === context.treasure?.side && treasure.slot === context.treasure.slot && treasure.definition.grantsFinisherQi === false)) return;
    const owner = this.owner(unit);
    if (
      owner.hp <= 0 ||
      !owner.definition.arts.finisher ||
      context.excludedCharge.includes(owner.id) ||
      amount <= 0
    )
      return;
    owner.finisherQi += amount;
    this.recordStatistic(owner, owner.definition.arts.finisher, 'finisherQiGenerated', amount);
  }

  private charge(
    unit: BattleActor,
    event: keyof typeof finisherQiRates,
    amount: number,
    context: EffectContext,
  ): void {
    this.grantQi(
      unit,
      (Math.max(0, amount) * finisherQiRates[event]) / this.owner(unit).base.maxhp,
      context,
    );
  }

  private application(context: EffectContext): void {
    const fraction = context.damageChargeFraction ?? 1;
    if (fraction <= 0) return;
    const caster = this.actor(context.caster);
    if (!caster) return;
    const owner = this.owner(caster);
    owner.chargeApplications ??= [];
    if (owner.chargeApplications.includes(context.release)) return;
    owner.chargeApplications.push(context.release);
    this.grantQi(owner, finisherApplicationQi * fraction, context);
  }

  private recipientCooldownKey(
    effect: BattleArtEffect,
    context: EffectContext,
  ): string {
    return 'recipient:' + context.art.name + ':' + JSON.stringify(effect);
  }

  private selectedEffectContext(
    context: EffectContext,
    target: BattleActor,
    asCaster = false,
  ): EffectContext {
    const caster = asCaster ? target : this.actor(context.caster);
    const targetting: BattleArtTargetting = asCaster
      ? { target: 'self' }
      : {
          target: target.side === caster?.side ? 'selfOrAlly' : 'enemy',
          type: 'all',
          condition: {
            kind: 'condition',
            condition: 'target.id == ' + target.id,
          },
        };
    targetting.named = (context.targetting ?? context.art.targetting).named;
    return {
      ...context,
      caster: caster?.id ?? context.caster,
      origin: asCaster ? target.id : context.origin,
      target: target.id,
      targetting,
      targetGroups: undefined,
      values: asCaster ? {} : context.values,
    };
  }

  private resourceGrantAllowance(
    effect: BattleGrantResourceEffect,
    context: EffectContext,
    target: BattleActor,
    commit: boolean,
    requested = Infinity,
  ): number {
    const limits: { key: string; rate: number; capacity: number }[] = [];
    if (effect.limit)
      limits.push({
        key: context.art.name + ':' + target.id + ':' + effect.resource,
        rate: this.amount(effect.limit.perSecond, context, target),
        capacity: this.amount(effect.limit.burst, context, target),
      });
    if (effect.sharedLimit)
      limits.push({
        key: 'shared:' + target.id + ':' + effect.resource,
        rate: effect.sharedLimit.perSecond,
        capacity: effect.sharedLimit.burst,
      });
    const budgets = this.state.resourceGainBudgets ?? {};
    const entries = limits.map((limit) => {
      const previous = budgets[limit.key];
      return {
        ...limit,
        tokens: Math.max(
          0,
          Math.min(
            limit.capacity,
            (previous?.tokens ?? limit.capacity) +
              Math.max(0, this.time - (previous?.time ?? this.time)) *
                limit.rate,
          ),
        ),
      };
    });
    const allowed = Math.max(
      0,
      Math.min(requested, ...entries.map((entry) => entry.tokens)),
    );
    if (commit) {
      this.state.resourceGainBudgets ??= {};
      for (const entry of entries)
        this.state.resourceGainBudgets[entry.key] = {
          tokens: entry.tokens - allowed,
          time: this.time,
        };
    }
    return allowed;
  }

  private deliverResource(
    effect: BattleGrantResourceEffect,
    context: EffectContext,
    target: BattleActor,
    requested: number,
  ): number {
    const caster = this.actor(context.caster);
    if (!caster) return 0;
    const cost = effect.resourceCost
      ? Math.floor(this.amount(effect.resourceCost.amount, context, target))
      : 0;
    if (
      effect.resourceCost &&
      this.buffStacks(caster, effect.resourceCost.resource) < cost
    )
      return 0;
    const allowed = this.resourceGrantAllowance(
      effect,
      context,
      target,
      false,
      requested,
    );
    if (allowed <= EPSILON) return 0;
    const gained = this.gainResource(
      target,
      effect.resource,
      allowed,
      context,
      undefined,
      true,
    );
    this.resourceGrantAllowance(effect, context, target, true, gained);
    if (gained > 0 && effect.resourceCost)
      this.consumeBuffStacks(caster, effect.resourceCost.resource, cost);
    return gained;
  }

  private releaseResourceGrants(): void {
    if (!this.state.queuedResourceGrants?.length) return;
    this.state.queuedResourceGrants = (
      this.state.queuedResourceGrants ?? []
    ).filter((grant) => {
      const target = this.actor(grant.target),
        caster = this.actor(grant.context.caster);
      if (
        !target ||
        !caster ||
        target.hp <= 0 ||
        caster.hp <= 0 ||
        (grant.expires !== undefined && grant.expires < this.time)
      )
        return false;
      const reach = grant.effect.queue?.range;
      if (
        reach &&
        distance(target.position, caster.position) > BATTLE_RANGE[reach]
      )
        return true;
      grant.remaining -= this.deliverResource(
        grant.effect,
        grant.context,
        target,
        grant.remaining,
      );
      return grant.remaining > EPSILON;
    });
  }

  private treasureContext(
    treasure: ActiveBattleTreasure,
    unit: BattleActor,
    event: Record<string, number> = {},
  ): EffectContext {
    return {
      ...this.context(unit, battleTreasureArt(treasure.definition), unit),
      release: this.id(),
      treasure: { side: treasure.side, slot: treasure.slot },
      event,
      indirect: true,
    };
  }

  private treasureReactions(
    holder: BattleActor,
    event: string,
    incoming: EffectContext,
  ): void {
    if (event !== 'defeated' && (holder.hp <= 0 || holder.defeated)) return;
    const incomingTreasure =
      incoming.treasure &&
      this.state.treasures?.find(
        (entry) =>
          entry.side === incoming.treasure?.side &&
          entry.slot === incoming.treasure.slot,
      );
    if (incomingTreasure?.definition.allowTriggeredTreasures === false) return;
    const originalCaster = this.actor(incoming.caster);
    const eventValues = {
      ...incoming.event,
      sourceId: incoming.caster,
      sourceBasePower: originalCaster
        ? this.owner(originalCaster).base.power
        : 0,
      sourceFriendly: Number(originalCaster?.side === holder.side),
      holderId: holder.id,
      actionTarget: incoming.target,
      selfSacrifice: Number(
        incoming.caster === holder.id &&
          incoming.art.effects.some((effect) => effect.kind === 'damageSelf'),
      ),
    };
    for (const treasure of this.state.treasures ?? []) {
      if (treasure.side !== holder.side) continue;
      for (const [index, reaction] of (
        treasure.definition.triggeredEffects ?? []
      ).entries()) {
        const healthEvent =
          reaction.trigger === 'healthLost' &&
          (event === 'damageTaken' || event === 'selfHarm') &&
          incoming.event.healthLost > 0;
        if (reaction.trigger !== event && !healthEvent) continue;
        if (
          reaction.martialResource &&
          getBattleArtResource(incoming.art) !== reaction.martialResource
        )
          continue;
        if (
          reaction.specialResource &&
          !incoming.art.costs?.some(
            (cost) => cost.resource === reaction.specialResource,
          )
        )
          continue;
        const holderContext = this.treasureContext(
          treasure,
          holder,
          eventValues,
        );
        if (!this.condition(reaction.condition, holderContext, holder))
          continue;
        if (reaction.healthBelow !== undefined) {
          const threshold = (holder.maxhp * reaction.healthBelow) / 100;
          if (
            holder.hp >= threshold ||
            holder.hp + (incoming.event.healthLost ?? 0) < threshold
          )
            continue;
        }
        const caster =
          reaction.caster === 'owner'
            ? this.owner(holder)
            : reaction.caster === 'source'
              ? originalCaster
              : holder;
        if (!caster || (caster.id !== holder.id && caster.hp <= 0)) continue;
        const context = this.treasureContext(treasure, caster, eventValues);
        context.targetting = reaction.targetting;
        const key =
          index + ':' + (reaction.scope === 'side' ? 'side' : caster.id);
        const progress = (treasure.progress[key] ??= {
          count: 0,
          uses: 0,
          readyAt: 0,
        });
        if (reaction.once && progress.uses > 0) continue;
        if (progress.readyAt > this.time + EPSILON && !reaction.retainProgress)
          continue;
        const threshold = reaction.accumulate
          ? this.amount(reaction.accumulate.threshold, context, caster)
          : (reaction.every ?? 1);
        progress.count = Math.min(
          threshold,
          progress.count +
            (reaction.accumulate
              ? this.amount(reaction.accumulate.amount, context, caster)
              : 1),
        );
        if (
          progress.count + EPSILON < threshold ||
          progress.readyAt > this.time + EPSILON
        )
          continue;
        if (
          reaction.requireUseful &&
          !reaction.effects.some((effect) =>
            this.useful(effect, context, caster),
          )
        )
          continue;
        progress.count = 0;
        progress.uses++;
        progress.readyAt = this.time + (reaction.cooldown ?? 0);
        this.visual('treasure', context, caster);
        this.effects(reaction.effects, context);
      }
    }
  }

  private pulseTreasures(): void {
    for (const treasure of this.state.treasures ?? []) {
      for (const [index, pulse] of (
        treasure.definition.intervalEffects ?? []
      ).entries()) {
        const next = treasure.nextTicks[index] ?? pulse.start ?? pulse.interval;
        if (next < 0 || next > this.time + EPSILON) continue;
        const units = this.live().filter(
          (unit) =>
            unit.side === treasure.side &&
            this.condition(
              pulse.casterCondition,
              this.treasureContext(treasure, unit),
              unit,
            ),
        );
        if (!units.length) continue;
        const casters = pulse.perUnit
          ? units
          : this.rank(units, units[0], pulse.casterSelection).slice(0, 1);
        let used = false;
        for (const unit of casters) {
          const context = this.treasureContext(treasure, unit);
          context.targetting = pulse.targetting;
          if (!this.condition(pulse.condition, context, unit)) continue;
          if (
            pulse.requireUseful &&
            !pulse.effects.some((effect) => this.useful(effect, context, unit))
          )
            continue;
          this.visual('treasure', context, unit);
          this.effects(pulse.effects, context);
          used = true;
        }
        if (used || !pulse.requireUseful)
          treasure.nextTicks[index] = pulse.once
            ? -1
            : this.time + Math.max(BATTLE_STEP, pulse.interval);
      }
    }
  }

  private emit(holder: BattleActor, event: string, incoming: EffectContext): void {
    if (++this.eventCount > 50000) throw new Error('Battle effect cycle exceeded the event budget');
    this.treasureReactions(holder, event, incoming);
    incoming = { ...incoming, treasure: undefined };
    const process = (
      triggers: BattleArt['triggeredEffects'],
      context: EffectContext,
      progress: Record<string, number> = holder.variables,
      contributors: readonly EffectContext[] = [],
    ) => {
      for (const [index, trigger] of (triggers ?? []).entries()) {
        if (trigger.trigger !== event || !this.condition(trigger.condition, context, holder)) continue;
        const cooldownKey = 'trigger:' + (context.buff ?? context.art.name) + ':' + index;
        if ((holder.cooldowns[cooldownKey] ?? 0) > this.time + EPSILON) continue;
        if (trigger.every) {
          const key = `trigger:${context.buff ?? context.art.name}:${index}`;
          progress[key] = (progress[key] ?? 0) + 1;
          if (progress[key] < trigger.every) continue;
          progress[key] = 0;
        }
        if (trigger.cooldown) holder.cooldowns[cooldownKey] = this.time + trigger.cooldown;
        for (const contribution of trigger.source === 'applier' ? contributors : [context]) {
          this.effects(trigger.effects, {
            ...contribution,
            art: trigger.vfx ? {
              ...contribution.art, name: `${context.buff ?? context.art.name} Activation`,
              type: 'martial', vfx: trigger.vfx,
            } : contribution.art,
          });
        }
      }
    };
    for (const art of Object.values(holder.definition.arts)) {
      if (art?.triggeredEffects)
        process(art.triggeredEffects, {
          ...incoming,
          caster: holder.id,
          origin: holder.id,
          target: holder.id,
          art,
          targetting: undefined,
          targetGroups: undefined,
          values: this.values(holder),
        });
    }
    for (const [name, state] of Object.entries(holder.resources)) {
      if (state.stacks <= 0) continue;
      const definition = this.catalogue.buffs[name];
      if (!definition?.triggeredEffects?.length) continue;
      state.variables ??= {};
      const context: EffectContext = {
        ...incoming,
        targetting: definition?.targetting,
        targetGroups: undefined,
        buff: name,
        caster: holder.id,
        origin: holder.id,
        target: holder.id,
        position: undefined,
        values: this.values(holder),
        statusValues: state.variables,
        stacks: state.stacks,
        indirect: true,
      };
      process(definition?.triggeredEffects, context, state.variables,
        Object.values(state.sources ?? {}).filter(source => source.stacks > 0).map(source => ({
          ...source.context,
          targetting: definition?.targetting,
          targetGroups: undefined,
          buff: name,
          origin: holder.id,
          target: holder.id,
          position: undefined,
          release: incoming.release,
          values: source.context.values,
          event: incoming.event,
          statusValues: state.variables,
          stacks: source.stacks,
          indirect: true,
        })),
      );
    }
    for (const status of [...holder.statuses]) {
      if (
        !holder.statuses.includes(status) ||
        (status.cohort !== undefined && incoming.visited.includes(status.cohort))
      )
        continue;
      const context: EffectContext = {
        ...status.context,
        origin: holder.id,
        target: holder.id,
        status: status.id,
        buff: status.definition.name,
        stacks: status.stacks,
        statusValues: status.variables,
        cohort: status.cohort,
        event: incoming.event,
        visited: [...incoming.visited],
        indirect: true,
        independentCurse:
          incoming.independentCurse !== false &&
          this.actor(status.caster)?.side !== holder.side &&
          (status.cohort === undefined || event === 'attackReleased'),
      };
      process(status.definition.triggeredEffects, {
        ...context,
        targetting: status.definition.targetting,
      });
    }
  }

  private visual(
    kind: BattleVisualEvent['kind'],
    context: EffectContext,
    target: BattleActor,
    amount?: number,
    effect?: BattleArtEffect,
  ): void {
    const origin = this.actor(context.origin);
    const basePower = this.actor(context.caster)?.base.power ?? 0;
    const from = context.treasure
      ? battleTreasurePosition(this.state.encounter, context.treasure.side, context.treasure.slot)
      : context.position ?? origin?.position ?? target.position;
    // A victim-centered impact still needs a direction for its death animation.
    const deathOrigin =
      kind === 'defeat' && distance(from, target.position) < EPSILON
        ? (origin?.id === target.id ? this.actor(context.caster) : origin)?.position
        : undefined;
    this.state.visuals.push({
      id: this.id(),
      time: this.time,
      kind,
      treasure: context.treasure,
      caster: context.caster,
      target: target.id,
      from: { ...(deathOrigin ?? from) },
      to: { ...target.position },
      art: context.art,
      amount,
      impact:
        kind === 'damage' && amount !== undefined && basePower > 0 ? amount / basePower : undefined,
      shape:
        effect?.kind === 'field'
          ? getBattleTargetShape(getBattleFieldTargetting(effect))
          : effect
            ? getBattleTargetShape(this.targetGroup(context, getBattleEffectTargetting(effect)))
            : undefined,
    });
  }

  private effects(effects: BattleArtEffect[], context: EffectContext): void {
    if (context.field !== undefined || context.indirect)
      context = { ...context, targetGroups: { named: {} } };
    for (const effect of effects) {
      const hits =
        effect.kind === 'damage' && effect.chain
          ? 1 + Math.max(0, Math.floor(this.amount(effect.chain.jumps, context)))
          : effect.kind === 'damage' && effect.hits
            ? Math.max(1, Math.floor(this.amount(effect.hits, context)))
            : 1;
      const delay = (effect.delay ?? 0) + (effect.travelTime ?? 0);
      const scheduled: ScheduledEffect = {
        id: this.id(),
        at: this.time + delay,
        context,
        effect,
        hit: 1,
        hits,
        successful: false,
        chain: effect.kind === 'damage' && effect.chain ? { visited: [] } : undefined,
      };
      if (delay > EPSILON) this.state.effects.push(scheduled);
      else this.resolve(scheduled);
      // Later effects in the same release see buffs just granted to the caster.
      if (
        delay <= EPSILON &&
        effect.kind === 'createBuff' &&
        this.targetGroup(context, effect.targetting).target === 'self'
      ) {
        const caster = this.actor(context.caster);
        if (caster) {
          context = {
            ...context,
            values: { ...context.values, ...this.values(caster) },
          };
          context.values.releasedDamageBoost = this.bonus(caster, 'damageBoost', context);
          context.values.releasedHealingBoost = this.bonus(caster, 'healingBoost', context);
          context.damageSources = this.contributions(caster, 'damageBoost', context).map(
            (entry) => ({
              amount: entry.amount,
              context: { ...entry.context, damageSources: undefined },
            }),
          );
        }
      }
    }
  }

  private resolve(scheduled: ScheduledEffect): void {
    const effect = scheduled.effect;
    let context = scheduled.context;
    const caster = this.actor(context.caster);
    if (!caster) return;
    const art = context.art;
    const targetting = getBattleTargetting(art);
    if (
      !scheduled.chain &&
      art.tracking === 'reacquire' &&
      (this.actor(context.target)?.hp ?? 0) <= 0
    ) {
      const target = this.rank(
        this.candidates(caster, getBattleCastingTarget(art), context).filter(
          (unit) =>
            distance(caster.position, unit.position) <=
            BATTLE_RANGE[getBattleTargetRange(targetting)],
        ),
        caster,
        targetting.target !== 'self' &&
          (targetting.type === undefined || targetting.type === 'individual')
          ? targetting.selection
          : 'closest',
      )[0];
      if (target) context = this.retarget(context, target);
    }
    const targets = this.recipients(effect, context);
    if (!targets.length) {
      this.finishHits(scheduled, context);
      return;
    }
    if (effect.requireUseful && !targets.some(target => this.useful(effect, context, target))) return;
    if (effect.barrierCost && !targets.some((target) => this.useful(effect, context, target)))
      return;
    const cooldownKey = `${context.art.name}:${JSON.stringify(effect)}`;
    if (effect.cooldown && (caster.cooldowns[cooldownKey] ?? 0) > this.time + EPSILON) return;
    const barrierCost = effect.barrierCost
      ? Math.max(0, this.amount(effect.barrierCost, context))
      : 0;
    if (caster.barrier < barrierCost) return;
    if (effect.resourceCost && effect.kind !== 'grantResource') {
      const cost = Math.floor(this.amount(effect.resourceCost.amount, context));
      if (this.buffStacks(caster, effect.resourceCost.resource) < cost) return;
      this.consumeBuffStacks(caster, effect.resourceCost.resource, cost);
    }
    caster.barrier -= barrierCost;
    if (effect.cooldown) caster.cooldowns[cooldownKey] = this.time + effect.cooldown;

    const batches = this.targetBatches(context, getBattleEffectTargetting(effect));
    const originCount =
      typeof this.targetGroup(context, getBattleEffectTargetting(effect)).origin === 'object'
        ? batches.length
        : 1;
    for (const batch of batches) {
      const batchContext = {
        ...context,
        origin: batch.origin,
        target: batch.anchor,
        position: batch.position ?? context.position,
      };
      const recipients = batch.targets.flatMap((id) => {
        const unit = this.actor(id);
        return unit && this.validRecipient(effect, batchContext, unit) ? [unit] : [];
      });
      if (recipients.length) {
        scheduled.chain?.visited.push(...recipients.map((unit) => unit.id));
        this.applyEffect(scheduled, batchContext, recipients, originCount);
      }
    }
    this.finishHits(scheduled, context);
  }

  private applyEffect(
    scheduled: ScheduledEffect,
    context: EffectContext,
    targets: BattleActor[],
    originCount = 1,
  ): void {
    context = {
      ...context,
      values: { ...context.values, recipients: targets.length },
    };
    const effect = scheduled.effect;
    const caster = this.actor(context.caster);
    if (!caster) return;
    if (effect.kind === 'sequence') {
      for (const target of targets) {
        this.effects(effect.effects, this.selectedEffectContext(context, target, effect.asCaster));
        if (effect.recipientCooldown) target.cooldowns[this.recipientCooldownKey(effect, context)] = this.time + effect.recipientCooldown;
      }
      return;
    }
    if (effect.kind === 'copyBuff') {
      const source = this.recipients({ kind: 'command', targetting: effect.from }, context)[0];
      if (!source || source.side === caster.side) return;
      const stacks = this.buffStacks(source, effect.buff.name);
      for (const target of targets) {
        if (target.id === source.id || target.side === caster.side) continue;
        const amount = Math.max(0, stacks - this.buffStacks(target, effect.buff.name));
        if (amount <= 0) continue;
        this.gainResource(target, effect.buff.name, amount, context);
        this.visual('copyBuff', context, target, amount, effect);
      }
      return;
    }
    if (effect.kind === 'transferHealth') {
      const allies = this.recipients({ kind: 'command', targetting: effect.to }, context)
        .filter(ally => ally.side === caster.side && ally.hp > 0);
      let remaining = Math.max(0, this.amount(effect.amount, context)) * desperation(this.pressureTime).restoration;
      for (const enemy of targets.filter(target => target.side !== caster.side)) {
        for (const ally of allies) {
          const equalizing = (enemy.hp * ally.maxhp - ally.hp * enemy.maxhp) / (enemy.maxhp + ally.maxhp);
          const amount = Math.max(0, Math.min(
            remaining, equalizing, enemy.hp,
            Math.min(ally.maxhp, ally.healthCeiling ?? Infinity) - ally.hp,
          ));
          if (amount <= EPSILON) continue;
          enemy.hp -= amount;
          ally.hp += amount;
          remaining -= amount;
          enemy.hostileWounds = (enemy.hostileWounds ?? 0) + amount;
          const healedWounds = Math.min(amount, ally.hostileWounds ?? 0);
          ally.hostileWounds = Math.max(0, (ally.hostileWounds ?? 0) - healedWounds);
          this.recordStatistic(caster, context.art, 'damage', amount);
          this.recordStatistic(caster, context.art, 'healing', amount);
          this.recordStatistic(enemy, context.art, 'damageTaken', amount);
          enemy.damageTakenBySource ??= {};
          enemy.damageTakenBySource[caster.id] = (enemy.damageTakenBySource[caster.id] ?? 0) + amount;
          const hit = {
            ...context, target: enemy.id, indirect: true,
            event: { amount, healthLost: amount, barrierLost: 0, attacker: caster.id, victim: enemy.id, hostile: 1, direct: 0 },
          };
          this.visual('damage', hit, enemy, amount, effect);
          this.visual('heal', context, ally, amount, effect);
          this.emit(caster, 'damageDealt', hit);
          this.emit(enemy, 'damageTaken', hit);
          this.charge(enemy, 'damageTaken', amount, hit);
          this.charge(caster, 'healing', healedWounds, context);
          this.application(context);
        }
      }
      return;
    }
    if (effect.kind === 'equalizeHealth') {
      const partners = this.recipients({ kind: 'command', targetting: effect.with }, context);
      const enemies = [...new Map([...targets, ...partners]
        .filter(unit => unit.hp > 0 && unit.side !== caster.side)
        .map(unit => [unit.id, unit])).values()];
      if (enemies.length < 2) return;
      const totalHealth = enemies.reduce((sum, unit) => sum + unit.hp, 0);
      const totalCapacity = enemies.reduce((sum, unit) => sum + unit.maxhp, 0);
      for (const unit of enemies) {
        const previous = unit.hp;
        unit.hp = totalHealth * unit.maxhp / totalCapacity;
        this.visual('equalizeHealth', context, unit, unit.hp - previous, effect);
      }
      this.application(context);
      return;
    }
    if (effect.kind === 'transferBarrier') {
      const allies = [...new Map(
        this.recipients(
          { kind: 'barrier', targetting: effect.to, amount: effect.amount }, context,
        ).filter((ally) => ally.side === caster.side && ally.hp > 0 && ally.barrier < ally.maxbarrier)
          .map((ally) => [ally.id, ally]),
      ).values()];
      let remaining = allies.reduce((sum, ally) => sum + ally.maxbarrier - ally.barrier, 0);
      let drained = 0;
      for (const enemy of targets.filter((target) => target.side !== caster.side)) {
        const amount = Math.min(
          remaining, enemy.barrier, Math.max(0, this.amount(effect.amount, context, enemy)),
        );
        if (amount <= 0) continue;
        enemy.barrier -= amount;
        let removed = amount;
        for (const layer of enemy.barrierSources ?? []) {
          const used = Math.min(removed, layer.amount);
          layer.amount -= used;
          removed -= used;
          if (removed <= EPSILON) break;
        }
        enemy.barrierSources = enemy.barrierSources?.filter((layer) => layer.amount > EPSILON);
        remaining -= amount;
        drained += amount;
        this.visual('damage', context, enemy, amount, effect);
      }
      let available = drained;
      let recipients = allies;
      while (available > EPSILON && recipients.length) {
        const share = available / recipients.length;
        for (const ally of recipients) {
          const amount = Math.min(share, ally.maxbarrier - ally.barrier);
          ally.barrier += amount;
          available -= amount;
          ally.barrierSources ??= [];
          ally.barrierSources.push({ amount, context: structuredClone(context) });
          this.recordStatistic(caster, context.art, 'barrier', amount);
          this.visual('barrier', context, ally, amount, effect);
          if (amount > 0 && effect.onSuccess) this.effects(effect.onSuccess, this.selectedEffectContext(context, ally));
        }
        recipients = recipients.filter((ally) => ally.maxbarrier - ally.barrier > EPSILON);
      }
      if (drained > 0) this.application(context);
      return;
    }
    if (effect.kind === 'consumeSummon') {
      const creations = targets.filter(unit => unit.ownerId === caster.id && unit.creation && unit.hp > 0);
      if (creations.length < effect.minimum) return;
      const replacement = effect.replacement;
      if (replacement && this.live().filter(unit =>
        unit.ownerId === caster.id && unit.creation?.name === replacement.unit.name,
      ).length >= replacement.maxActive) return;
      const anchor = {
        ...creations[0],
        position: {
          x: creations.reduce((sum, unit) => sum + unit.position.x, 0) / creations.length,
          y: creations.reduce((sum, unit) => sum + unit.position.y, 0) / creations.length,
        },
      };
      for (const unit of creations) {
        this.effects(effect.effects ?? [], {
          ...context, origin: unit.id, target: unit.id, targetGroups: undefined,
        });
        this.defeat(unit, context);
      }
      if (replacement) this.summon({
        kind: 'summon', ...replacement, amount: { value: 1, stat: undefined },
      }, context, anchor);
      return;
    }
    if (effect.kind === 'field') {
      if (caster.hp <= 0 || effect.maxActive <= 0) return;
      const group = this.targetGroup(context, getBattleEffectTargetting(effect));
      const centers =
        group.type === undefined || group.type === 'individual' ? targets : targets.slice(0, 1);
      for (const center of centers) {
        const key = `${context.caster}:${effect.identity ?? context.art.name}:${effect.identity ? '' : JSON.stringify(effect)}`;
        const existing = this.state.fields.filter((field) => field.key === key);
        if (!effect.duration && existing.length >= effect.maxActive) break;
        while (existing.length >= effect.maxActive) {
          const replaced = existing.shift();
          this.state.fields = this.state.fields.filter((field) => field !== replaced);
        }
        this.state.fields.push({
          id: this.id(),
          key,
          context: { ...context, target: center.id },
          effect,
          shape: getBattleTargetShape(getBattleFieldTargetting(effect)),
          direction: { ...center.position },
          position: { ...(context.position ?? center.position) },
          expires: effect.duration ? this.time + this.amount(effect.duration, context) : undefined,
          starts: this.time,
          recipientTotals: {},
          nextTick: this.time + effect.interval,
          tick: 0,
        });
        this.visual('field', context, center, undefined, effect);
      }
      return;
    }

    const field =
      context.field !== undefined
        ? this.state.fields.find((entry) => entry.id === context.field)
        : undefined;
    const amountPerTarget = (scaling: Scaling, target: BattleActor): number =>
      this.amount(scaling, { ...context, target: target.id }, target) /
      (effect.shareAmount ? originCount : 1);
    let cohort: number | undefined;
    if (effect.kind === 'createBuff' && !effect.buff.canStack && effect.linked) {
      cohort = this.id();
      this.state.cohorts.push({
        id: cohort,
        members: targets.map((target) => target.id),
        variables: { ...effect.buff.additionalVariables },
      });
    }
    const amplification =
      ['damage', 'heal', 'barrier'].includes(effect.kind) && !context.indirect
        ? caster.modifiers
            .filter(
              (modifier): modifier is TimedEffect & { kind: 'amplify' } =>
                modifier.kind === 'amplify' && modifier.uses > 0 && modifier.budget > 0,
            )
            .sort((a, b) => b.amount - a.amount)[0]
        : undefined;
    let amplified = false;
    for (const target of targets) {
      const ctx = {
        ...context,
        target: target.id,
        damageChargeFraction: effect.chargeFraction
          ? this.amount(effect.chargeFraction, context, target)
          : context.damageChargeFraction,
      };
      const value = (scaling: Scaling) => this.amount(scaling, ctx, target);
      const amplify = (amount: number): number => {
        if (!amplification || (target.side !== caster.side && effect.kind !== 'damage'))
          return amount;
        const extra = Math.min(
          amplification.budget,
          Math.max(0, (amount * amplification.amount) / 100),
        );
        amplification.budget -= extra;
        amplified ||= extra > 0;
        return amount + extra;
      };
      let successful = true;
      switch (effect.kind) {
        case 'grantResource': {
          if (effect.resourceCost && this.buffStacks(caster, effect.resourceCost.resource) < Math.floor(value(effect.resourceCost.amount))) { successful = false; break; }
          const normalization = effect.normalizePower ? Math.min(1, this.owner(caster).base.power / target.base.power) : 1;
          const requested = Math.max(0, Math.floor(value(effect.amount) * normalization));
          const gained = this.deliverResource(effect, ctx, target, requested);
          let queued = 0;
          if (effect.queue && requested - gained > EPSILON) {
            const entries = this.state.queuedResourceGrants ??= [];
            const existing = entries.find(entry => entry.target === target.id && entry.effect.resource === effect.resource && entry.context.art.name === ctx.art.name);
            const remaining = Math.min(Math.floor(value(effect.queue.capacity)), (existing?.remaining ?? 0) + requested - gained);
            queued = remaining - (existing?.remaining ?? 0);
            const pending = { target: target.id, remaining, expires: effect.queue.duration === undefined ? undefined : this.time + effect.queue.duration,
              context: structuredClone(ctx), effect: { ...effect, resourceCost: undefined } };
            if (existing) Object.assign(existing, pending);
            else entries.push(pending);
            if (gained <= EPSILON && queued > 0 && effect.resourceCost) this.consumeBuffStacks(caster, effect.resourceCost.resource, value(effect.resourceCost.amount));
          }
          successful = gained > EPSILON || queued > EPSILON;
          break;
        }
        case 'command': {
          if (target.ownerId !== caster.id || !target.creation || target.stunUntil > this.time) break;
          const art = target.definition.arts.martial;
          const recipient = this.select(target, art, true, true);
          if (!recipient) break;
          const command = {
            ...this.context(target, art, recipient),
            release: this.id(),
            excludedCharge: [...new Set([...ctx.excludedCharge, ...target.excludedCharge])],
          };
          this.effects(art.effects, command);
          this.emit(target, 'martialReleased', command);
          this.reflectionResource(target, 'martialReleased', command);
          if (art.targetting.target === 'enemy') this.emit(target, 'attackReleased', command);
          break;
        }
        case 'detonateBuff': {
          const stacks = this.consumeBuffStacks(
            target, effect.buff, this.buffStacks(target, effect.buff),
          );
          const amount =
            this.amount(effect.baseDamage, ctx, target) +
            this.amount(effect.amount, { ...ctx, stacks: 1 }, target) * stacks;
          this.recordStatistic(caster, ctx.art, 'resourcesSpent', stacks);
          this.applyEffect(
            { ...scheduled, effect: { kind: 'damage', amount: { value: amount, stat: undefined } } },
            ctx, [target],
          );
          break;
        }
        case 'damageSelf':
        case 'damage': {
          const hostile = target.side !== caster.side;
          if (
            effect.kind === 'damageSelf' &&
            !hostile &&
            (target.variables.selfDamageBlockedUntil ?? 0) > this.time
          )
            break;
          const outgoing =
            hostile && effect.damageType !== 'true'
              ? 1 +
                (context.values.releasedDamageBoost ?? this.bonus(caster, 'damageBoost', ctx)) / 100
              : 1;
          const chainMultiplier =
            effect.kind === 'damage' && effect.chain
              ? effect.chain.damageMultiplier ** (scheduled.hit - 1)
              : 1;
          const raw = Math.max(
            0,
            amountPerTarget(effect.amount, target) * outgoing * chainMultiplier,
          );
          const amount =
            (effect.damageType === 'true' ? raw : amplify(raw)) *
            (hostile ? desperation(this.pressureTime).damage : 1);
          const successful = this.damage(target, amount, effect, ctx);
          scheduled.successful ||= successful;
          break;
        }
        case 'heal': {
          if (target.hp <= 0) break;
          const availableHealing = Math.max(
            0,
            amplify(
              amountPerTarget(effect.amount, target) *
                (1 +
                  (context.values.releasedHealingBoost ??
                    this.bonus(caster, 'healingBoost', ctx)) / 100),
            ),
          ) * desperation(this.pressureTime).restoration;
          const amount = Math.min(target.maxhp - target.hp, availableHealing);
          const limited =
            effect.maxPerRecipient && field
              ? Math.min(
                  amount,
                  Math.max(
                    0,
                    value(effect.maxPerRecipient) - (field.recipientTotals?.[target.id] ?? 0),
                  ),
                )
              : amount;
          if (field) {
            field.recipientTotals ??= {};
            field.recipientTotals[target.id] = (field.recipientTotals[target.id] ?? 0) + limited;
          }
          const hostileHealing = Math.min(limited, target.hostileWounds ?? 0);
          target.hostileWounds = Math.max(0, (target.hostileWounds ?? 0) - hostileHealing);
          if (target.id !== caster.id) this.charge(caster, 'healing', hostileHealing, ctx);
          target.hp += limited;
          this.recordStatistic(caster, ctx.art, 'healing', limited);
          this.enforceCeiling(target);
          if (limited > 0) this.visual('heal', ctx, target, limited, effect);
          if (effect.overhealBarrier) {
            const remainingBudget = effect.maxPerRecipient && field
              ? Math.max(0, value(effect.maxPerRecipient) - (field.recipientTotals?.[target.id] ?? 0))
              : Infinity;
            const overflow = Math.min(target.maxbarrier - target.barrier,
              Math.max(0, availableHealing - amount), remainingBudget);
            if (overflow > 0) {
              target.barrier += overflow;
              target.barrierSources ??= [];
              target.barrierSources.push({ amount: overflow, context: structuredClone(ctx) });
              this.recordStatistic(caster, ctx.art, 'barrier', overflow);
              this.visual('barrier', ctx, target, overflow, effect);
              if (field) {
                field.recipientTotals ??= {};
                field.recipientTotals[target.id] = (field.recipientTotals[target.id] ?? 0) + overflow;
              }
            }
          }
          break;
        }
        case 'barrier': {
          const amount = Math.min(
            target.maxbarrier - target.barrier,
            Math.max(0, amplify(amountPerTarget(effect.amount, target))) *
              desperation(this.pressureTime).restoration,
          );
          target.barrier += amount;
          target.barrierSources ??= [];
          if (amount > 0)
            target.barrierSources.push({
              amount,
              context: structuredClone(ctx),
            });
          this.recordStatistic(caster, ctx.art, 'barrier', amount);
          if (amount > 0) this.visual('barrier', ctx, target, amount, effect);
          if (amount > 0) this.emit(target, 'barrierGranted', { ...ctx, event: { ...ctx.event, amount } });
          break;
        }
        case 'martialResource': {
          this.changeMartialResource(target, value(effect.amount), ctx, effect.mode);
          break;
        }
        case 'finisherQi': {
          if (target.maxFinisherQi <= 0) break;
          let amount = Math.max(0, value(effect.amount));
          if (effect.transfer) {
            amount = Math.min(amount, caster.finisherQi);
            caster.finisherQi -= amount;
          }
          target.finisherQi += amount;
          this.recordStatistic(target, ctx.art, 'finisherQiReceived', amount);
          if (amount > 0) this.visual('finisherQi', ctx, target, amount, effect);
          break;
        }
        case 'consumeBuff': {
          const name = effect.buff === 'self' ? context.buff : effect.buff;
          if (!name) break;
          const paid = this.consumeBuffStacks(
            target,
            name,
            value(effect.amount),
            effect.buff === 'self' ? context.status : undefined,
          );
          if (effect.recordAs) context.values[effect.recordAs] = paid;
          this.recordStatistic(caster, ctx.art, 'resourcesSpent', paid);
          break;
        }
        case 'convertResource': {
          const paid = this.consumeBuffStacks(caster, effect.source, value(effect.amount));
          if (paid > 0) {
            this.recordStatistic(caster, ctx.art, 'resourcesSpent', paid);

            this.gainResource(
              target,
              effect.resource,
              this.amount(effect.output, { ...ctx, consumed: paid }, target),
              ctx,
            );
          }
          break;
        }
        case 'stun': {
          const duration = value(effect.duration);
          if (duration <= 0) break;
          target.stunUntil = Math.max(target.stunUntil, this.time + duration);
          this.application(ctx);
          this.visual('stun', ctx, target, undefined, effect);
          break;
        }
        case 'move': {
          if (effect.mode === 'shiftField') {
            const field = this.state.fields.find(
              (entry) =>
                entry.context.caster === caster.id && entry.effect.identity === effect.field,
            );
            if (field) {
              const length = distance(field.position, target.position);
              const ratio = length > EPSILON ? Math.min(1, value(effect.amount) / length) : 0;
              field.position = {
                x: field.position.x + (target.position.x - field.position.x) * ratio,
                y: field.position.y + (target.position.y - field.position.y) * ratio,
              };
              this.visual('move', ctx, target, undefined, effect);
            }
            break;
          }
          const destination = this.movementDestination(effect, ctx, target);
          const mover =
            effect.mode === 'knockback' || effect.mode === 'pull'
              ? target
              : this.actor(context.origin);
          if (destination && mover && mover.hp > 0) {
            mover.position = destination;
            this.visual('move', ctx, mover, undefined, effect);
          }
          break;
        }
        case 'summon':
          this.summon(effect, ctx, target);
          break;
        case 'upgradeSummon': {
          if (target.ownerId !== caster.id || !target.creation) break;
          const stats: (keyof typeof effect.stats)[] = ['power', 'maxhp', 'maxbarrier', 'speed'];
          for (const stat of stats) {
            const scaling = effect.stats[stat];
            if (scaling) target.base[stat] += value(scaling);
          }
          this.refresh(target);
          this.visual('upgradeSummon', ctx, target, undefined, effect);
          break;
        }
        case 'markTarget':
          if (target.side !== caster.side) caster.markedEnemy = target.id;
          break;
        case 'trigger': {
          const event = { ...context.event };
          for (const [key, scaling] of Object.entries(effect.context ?? {}))
            event[key] = value(scaling);
          this.emit(target, effect.trigger, { ...ctx, event });
          break;
        }
        case 'setState': {
          let variables = target.variables;
          if (effect.resource) variables = target.resources[effect.resource]?.variables ?? {};
          if (effect.status) {
            const status = target.statuses.find(
              (entry) => entry.definition.name === effect.status && entry.caster === context.caster,
            );
            variables = status?.cohort
              ? (this.state.cohorts.find((entry) => entry.id === status.cohort)?.variables ??
                status.variables)
              : (status?.variables ?? context.statusValues ?? {});
          }
          variables[effect.key] =
            (effect.mode === 'add' ? (variables[effect.key] ?? 0) : 0) + value(effect.value);
          break;
        }
        case 'intercept': {
          const interceptor =
            effect.interceptor === 'caster'
              ? caster
              : effect.interceptor === 'selected'
                ? this.recipients({ kind: 'command', targetting: effect.interceptorTargetting }, context)[0]
              : this.rank(
                  this.live().filter(
                    (unit) =>
                      unit.ownerId === caster.id &&
                      (!effect.interceptorFamily ||
                        unit.creation?.family === effect.interceptorFamily),
                  ),
                  caster,
                  effect.interceptorSelection,
                )[0];
          if (interceptor && interceptor.id !== target.id) {
            if (
              target.modifiers.some(
                (modifier) =>
                  modifier.kind === 'intercept' &&
                  (modifier.interceptor === interceptor.id ||
                    (effect.interceptor === 'selected' && this.actor(modifier.interceptor)?.side !== target.side)) &&
                  (this.actor(modifier.interceptor)?.hp ?? 0) > 0 &&
                  (modifier.budgetKey ? (this.state.interceptBudgets?.[modifier.budgetKey] ?? 0) : (modifier.budget ?? Infinity)) > 0 &&
                  modifier.expires > this.time &&
                  modifier.percent > value(effect.percent),
              )
            )
              break;
            const budgetKey = effect.budget
              ? `${context.release}:${JSON.stringify(effect)}`
              : undefined;
            if (budgetKey && effect.budget) {
              this.state.interceptBudgets ??= {};
              this.state.interceptBudgets[budgetKey] ??= value(effect.budget);
            }
            if (!effect.duration && effect.interceptor === 'caster') {
              for (const other of this.state.actors)
                if (other.id !== target.id)
                  other.modifiers = other.modifiers.filter(
                    (modifier) =>
                      modifier.kind !== 'intercept' ||
                      modifier.interceptor !== interceptor.id ||
                      modifier.context.art.name !== ctx.art.name,
                  );
            }
            target.modifiers = target.modifiers.filter(
              (modifier) =>
                !(modifier.kind === 'intercept' && (modifier.interceptor === interceptor.id ||
                  (effect.interceptor === 'selected' && this.actor(modifier.interceptor)?.side !== target.side))),
            );
            target.modifiers.push({
              id: this.id(),
              kind: 'intercept',
              interceptor: interceptor.id,
              percent: value(effect.percent),
              percentScaling: effect.percent,
              guardRange: effect.guardRange ? BATTLE_RANGE[effect.guardRange] : undefined,
              expires: effect.duration ? this.time + value(effect.duration) : Infinity,
              condition: effect.condition,
              context: ctx,
              budget: effect.budget ? value(effect.budget) : undefined,
              budgetKey,
            });
            if (effect.follow) {
              interceptor.guardTarget = target.id;
              interceptor.guardUntil = effect.duration
                ? this.time + value(effect.duration)
                : undefined;
            }
            this.visual('intercept', ctx, target, undefined, effect);
          }
          break;
        }
        case 'amplify': {
          const existing = ctx.buff && this.catalogue.buffs[ctx.buff]?.inscription ? target.modifiers.find(
            modifier => modifier.kind === 'amplify' && modifier.context.buff === ctx.buff &&
              modifier.context.release === ctx.release && modifier.expires > this.time,
          ) : undefined;
          if (existing?.kind === 'amplify') {
            existing.amount += value(effect.amount);
            existing.budget += value(effect.budget);
            break;
          }
          target.modifiers.push({
            id: this.id(),
            kind: 'amplify',
            amount: value(effect.amount),
            budget: value(effect.budget),
            uses: value(effect.uses),
            expires: this.time + value(effect.duration),
            context: ctx,
          });
          this.visual('amplify', ctx, target, undefined, effect);
          break;
        }
        case 'dodge':
          target.modifiers.push({
            id: this.id(),
            kind: 'dodge',
            expires: this.time + value(effect.duration),
            hits: effect.hits ? value(effect.hits) : undefined,
            context: ctx,
          });
          this.visual('dodge', ctx, target, undefined, effect);
          break;
        case 'cleanse': {
          let count = Math.max(0, Math.floor(value(effect.amount)));
          const original = count;
          for (const buff of [...target.statuses]) {
            if (count <= 0) break;
            if (effect.mode === 'beneficialTimed'
              ? buff.expires === undefined || this.actor(buff.caster)?.side !== target.side
              : this.actor(buff.caster)?.side === caster.side) continue;
            count -= this.consumeBuffStacks(target, buff.definition.name, count, buff.id);
          }
          for (const state of effect.mode === 'beneficialTimed' ? [] : Object.values(target.resources))
            for (const source of Object.values(state.sources ?? {})) {
              if (count <= 0) break;
              if (this.actor(source.context.caster)?.side === caster.side) continue;
              const removed = Math.min(count, source.stacks);
              source.stacks -= removed;
              state.stacks -= removed;
              count -= removed;
            }
          successful = count < original;
          this.visual('cleanse', ctx, target, undefined, effect);
          break;
        }
        case 'createBuff': {
          if (effect.buff.canStack) {
            this.gainResource(
              target,
              effect.buff.name,
              value(effect.amount),
              ctx,
              effect.initialState,
            );
            break;
          }
          const buff = effect.buff;
          if (value(effect.amount) <= 0) break;
          const variables = { ...buff.additionalVariables };
          for (const [key, scaling] of Object.entries(effect.initialState ?? {}))
            variables[key] = value(scaling);
          if (cohort)
            Object.assign(
              this.state.cohorts.find((entry) => entry.id === cohort)?.variables ?? {},
              variables,
            );
          target.statuses = target.statuses.filter(
            (status) => !((buff.unique || status.caster === caster.id) && status.definition.name === buff.name),
          );
          const status: ActiveBattleBuff = {
            id: this.id(),
            definition: buff,
            caster: caster.id,
            stacks: 1,
            art: context.art,
            expires: buff.duration ? this.time + value(buff.duration) : undefined,
            nextTicks: (buff.intervalEffects ?? []).map(
              (periodic) => this.time + periodic.interval,
            ),
            variables,
            context: ctx,
            cohort,
            stats: buff.stats
              ? Object.fromEntries(
                  Object.entries(buff.stats).map(([stat, scaling]) => [
                    stat,
                    {
                      value: value({ ...scaling, eqn: undefined }),
                      stat: undefined,
                      eqn: scaling.eqn,
                    },
                  ]),
                )
              : undefined,
          };
          target.statuses.push(status);
          if (target.id !== caster.id) this.application(ctx);
          const applied = {
            ...ctx,
            targetting: buff.targetting,
            origin: target.id,
            target: target.id,
            status: status.id,
            buff: buff.name,
            stacks: status.stacks,
            statusValues: variables,
            cohort,
            indirect: true,
          };
          for (const trigger of buff.triggeredEffects ?? [])
            if (trigger.trigger === 'applied' && this.condition(trigger.condition, applied, target))
              this.effects(trigger.effects, applied);
          this.visual('createBuff', ctx, target, undefined, effect);
          break;
        }
        case 'removeStatus': {
          const removed = target.statuses.filter(
            (status) =>
              status.definition.name === effect.status && status.caster === context.caster,
          );
          for (const status of removed)
            if (status.cohort && !context.visited.includes(status.cohort))
              context.visited.push(status.cohort);
          target.statuses = target.statuses.filter((status) => !removed.includes(status));
          break;
        }
      }
      if (successful) {
        if (effect.recipientCooldown) target.cooldowns[this.recipientCooldownKey(effect, ctx)] = this.time + effect.recipientCooldown;
        if (effect.onSuccess) this.effects(effect.onSuccess, this.selectedEffectContext(ctx, target));
      }
      this.refresh(target);
    }
    if (amplified && amplification) amplification.uses--;
  }

  private finishHits(scheduled: ScheduledEffect, context: EffectContext): void {
    if (scheduled.effect.kind !== 'damage') return;
    if (scheduled.hit < scheduled.hits) {
      const chain = scheduled.effect.chain;
      if (chain && scheduled.chain) {
        const previousId = scheduled.chain.visited.at(-1);
        const previous = previousId === undefined ? undefined : this.actor(previousId);
        if (!previous) return;
        const nextContext = {
          ...context,
          position: { ...previous.position },
          targetGroups: undefined,
        };
        const batches = this.selectTargetBatches(
          this.targetGroup(context, chain.targetting),
          { ...nextContext, origin: previous.id },
          [],
          context.art.tracking === 'reacquire' ? [previous.id] : scheduled.chain.visited,
        );
        const target = batches.flatMap((batch) => batch.targets)[0];
        if (target === undefined) {
          if (scheduled.successful && scheduled.effect.finalEffects)
            this.effects(scheduled.effect.finalEffects, context);
          return;
        }
        const batch = {
          targets: [target],
          origin: context.origin,
          anchor: target,
        };
        context = {
          ...nextContext,
          target,
          targetGroups: {
            primary: scheduled.effect.targetting ? undefined : [batch],
            named: scheduled.effect.targetting ? { [scheduled.effect.targetting]: [batch] } : {},
          },
        };
      }
      const next = {
        ...scheduled,
        id: this.id(),
        context,
        hit: scheduled.hit + 1,
        at:
          this.time +
          (scheduled.effect.chain?.interval ?? scheduled.effect.interval ?? BATTLE_STEP),
      };
      this.state.effects.push(next);
    } else if (scheduled.successful && scheduled.effect.finalEffects)
      this.effects(scheduled.effect.finalEffects, context);
  }

  private buffStacks(holder: BattleActor, name: string): number {
    return (
      (holder.resources[name]?.stacks ?? 0) +
      holder.statuses
        .filter(
          (buff) =>
            buff.definition.name === name &&
            (buff.expires === undefined || buff.expires >= this.time),
        )
        .reduce((total, buff) => total + buff.stacks, 0)
    );
  }

  private opposingBuffStacks(holder: BattleActor, side: BattleSide): number {
    const instances = holder.statuses
      .filter((buff) => this.actor(buff.caster)?.side !== side)
      .reduce((total, buff) => total + buff.stacks, 0);
    return (
      instances +
      Object.values(holder.resources).reduce(
        (total, state) =>
          total +
          Object.values(state.sources ?? {})
            .filter((source) => this.actor(source.context.caster)?.side !== side)
            .reduce((stacks, source) => stacks + source.stacks, 0),
        0,
      )
    );
  }

  private beneficialTimedBuffStacks(holder: BattleActor): number {
    return holder.statuses.filter(status => status.expires !== undefined &&
      this.actor(status.caster)?.side === holder.side && status.expires > this.time)
      .reduce((total, status) => total + status.stacks, 0);
  }

  private consumeBuffStacks(
    holder: BattleActor,
    name: string,
    amount: number,
    instance?: number,
  ): number {
    const requested = Math.max(0, Math.floor(amount));
    let remaining = requested;
    const state = instance === undefined ? holder.resources[name] : undefined;
    if (state) {
      const paid = Math.min(state.stacks, remaining);
      const ratio = state.stacks > 0 ? paid / state.stacks : 0;
      // Apportion whole stacks across sources so later cleanses cannot remove fractions.
      let cumulative = 0;
      let removed = 0;
      for (const source of Object.values(state.sources ?? {})) {
        cumulative += source.stacks * ratio;
        const count = Math.min(
          source.stacks,
          paid - removed,
          Math.floor(cumulative + EPSILON) - removed,
        );
        source.stacks -= count;
        removed += count;
      }
      state.stacks -= paid;
      remaining -= paid;
    }
    for (const buff of holder.statuses) {
      if (buff.definition.name !== name || (instance !== undefined && buff.id !== instance))
        continue;
      const paid = Math.min(buff.stacks, remaining);
      buff.stacks -= paid;
      remaining -= paid;
    }
    holder.statuses = holder.statuses.filter((buff) => buff.stacks > 0);
    return requested - remaining;
  }

  /** Generate only the original Martial's resource, preserving its authored recipients. */
  private changeMartialResource(
    unit: BattleActor, amount: number, feedback: EffectContext, mode?: 'drain',
  ): void {
    if (unit.hp <= 0 || amount <= 0 || unit.creation?.reflection) return;
    const art = unit.definition.arts.martial;
    const resource = getBattleArtResource(art);
    const effect = art.effects.find(effect =>
      effect.kind === 'createBuff' && effect.buff.name === resource && effect.buff.canStack);
    if (!effect || effect.kind !== 'createBuff') return;
    const victim = this.actor(feedback.event.victim ?? feedback.target);
    const context = {
      ...this.context(unit, art, victim?.hp && victim.side !== unit.side ? victim : unit),
      release: feedback.release || this.id(),
      excludedCharge: [...feedback.excludedCharge],
    };
    for (const recipient of this.recipients(effect, context)) {
      const changed = mode === 'drain'
        ? this.consumeBuffStacks(recipient, effect.buff.name, amount)
        : this.gainResource(recipient, effect.buff.name, amount, context, effect.initialState);
      if (mode === 'drain' && changed > 0) this.refresh(recipient);
      if (changed > 0) this.visual('martialResource', feedback, unit, mode === 'drain' ? -changed : changed, {
        kind: 'martialResource', mode, amount: { value: changed, stat: undefined },
      });
    }
  }

  private reflectionResource(
    image: BattleActor,
    trigger: 'martialReleased' | 'damageTaken',
    context: EffectContext,
  ): void {
    const gain = image.creation?.reflection?.resourceGain;
    const original = image.reflectionOf === undefined ? undefined : this.actor(image.reflectionOf);
    if (!gain || gain.trigger !== trigger || !original || original.hp <= 0) return;
    const count = (image.variables.reflectionResourceEvents ?? 0) + 1;
    image.variables.reflectionResourceEvents = count;
    if (count % gain.every !== 0) return;
    const owner = image.ownerId === undefined ? undefined : this.actor(image.ownerId);
    this.changeMartialResource(original, gain.amount, {
      ...context, origin: image.id, caster: owner?.id ?? image.id,
      art: owner?.definition.arts.martial ?? context.art,
    });
  }

  private gainResource(
    target: BattleActor,
    name: string,
    amount: number,
    context: EffectContext,
    initial?: Record<string, Scaling>,
    external = false,
  ): number {
    const definition = this.catalogue.buffs[name];
    if (!definition?.canStack) throw new Error(`Unknown stacking buff: ${name}`);
    const builder = this.actor(context.caster);
    if (!external && builder && name === getBattleArtResource(builder.definition.arts.martial))
      amount *= Math.max(0, 1 + this.bonus(builder, 'martialResourceGain', context) / 100);
    const state = target.resources[name] ?? {
      stacks: 0,
      variables: { ...definition.additionalVariables },
    };
    const maximum = definition.maxStacks
      ? this.amount(
          definition.maxStacks,
          { ...context, caster: target.id, values: this.values(target) },
          target,
        )
      : Infinity;
    const gain = Math.floor(Math.min(Math.max(0, amount), Math.max(0, maximum - state.stacks)));
    if (gain <= 0) return 0;
    state.sources ??= {};
    const attributed = Object.values(state.sources).reduce((sum, source) => sum + source.stacks, 0);
    if (state.stacks > attributed)
      state.sources[target.id] = {
        stacks: (state.sources[target.id]?.stacks ?? 0) + state.stacks - attributed,
        context: this.context(target, target.definition.arts.martial, target),
      };
    state.stacks += gain;
    const sourceKey = context.excludedCharge.length ? -context.release : context.caster;
    const prior = state.sources[sourceKey];
    state.sources[sourceKey] = {
      stacks: (prior?.stacks ?? 0) + gain,
      context: structuredClone({ ...context, damageSources: undefined }),
    };
    if (target.id !== context.caster) this.application(context);
    if (definition.duration)
      state.expiresAt = this.time + this.amount(definition.duration, context, target);
    state.nextEffectAt ??= (definition.intervalEffects ?? []).map(
      (effect) => this.time + effect.interval,
    );
    state.variables ??= {};
    for (const [key, scaling] of Object.entries(initial ?? {}))
      state.variables[key] = this.amount(scaling, context, target);
    target.resources[name] = state;
    const caster = this.actor(context.caster);
    if (caster) this.recordStatistic(caster, context.art, 'resourcesBuilt', gain);
    this.refresh(target);
    const applied = {
      ...context,
      buff: name,
      targetting: definition.targetting,
      origin: target.id,
      target: target.id,
      values: { ...this.values(target), ...state.variables },
      statusValues: state.variables,
      stacks: state.stacks,
      indirect: true,
    };
    for (const trigger of definition.triggeredEffects ?? [])
      if (trigger.trigger === 'applied' && this.condition(trigger.condition, applied, target))
        this.effects(trigger.effects, applied);
    return gain;
  }

  private damage(
    target: BattleActor,
    amount: number,
    effect: Extract<BattleArtEffect, { kind: 'damage' | 'damageSelf' }>,
    context: EffectContext,
    redirected = false,
  ): boolean {
    if (target.hp <= 0 || amount <= 0) return false;
    const caster = this.actor(context.caster);
    if (!caster) return false;
    const hostile = target.side !== caster.side;
    const trueDamage = effect.damageType === 'true';
    const bypassDamageReduction =
      trueDamage || (effect.kind === 'damage' && effect.bypassDamageReduction);
    const bypassBarrier = trueDamage || (effect.kind === 'damage' && effect.bypassBarrier);
    const dodge =
      hostile && !bypassDamageReduction
        ? target.modifiers.find(
            (modifier) =>
              modifier.kind === 'dodge' && (modifier.hits === undefined || modifier.hits > 0),
          )
        : undefined;
    if (dodge?.kind === 'dodge') {
      if (dodge.hits !== undefined) dodge.hits--;
      this.visual('dodge', context, target);
      this.emit(target, 'attackDodged', {
        ...context, event: { ...context.event, attacker: caster.id, victim: target.id },
      });
      return false;
    }
    const suppression =
      trueDamage || (effect.kind === 'damageSelf' && !hostile)
        ? []
        : this.contributions(caster, 'weakness', context);
    const weakness =
      clamp(
        suppression.reduce((sum, entry) => sum + entry.amount, 0),
        0,
        90,
      ) / 100;
    let incoming = Math.max(0, amount) * (redirected ? 1 : 1 - weakness);
    if (hostile && !redirected && !trueDamage) {
      for (const modifier of target.modifiers) {
        if (modifier.kind !== 'intercept') continue;
        const budget = modifier.budgetKey
          ? (this.state.interceptBudgets?.[modifier.budgetKey] ?? 0)
          : (modifier.budget ?? Infinity);
        if (budget <= 0) continue;
        const interceptor = this.actor(modifier.interceptor);
        if (
          !interceptor ||
          interceptor.hp <= 0 ||
          (modifier.guardRange !== undefined && distance(interceptor.position, target.position) > modifier.guardRange + EPSILON) ||
          !this.condition(modifier.condition, { ...modifier.context, values: {} }, target)
        )
          continue;
        const percent = this.amount(
          modifier.percentScaling,
          { ...modifier.context, values: {} },
          target,
        );
        const barrierMultiplier =
          effect.damageType === 'disruption' ? 2 : effect.damageType === 'corrupt' ? 0.5 : 1;
        const healthMultiplier =
          effect.damageType === 'disruption' ? 0.5 : effect.damageType === 'corrupt' ? 2 : 1;
        const defense = bypassDamageReduction
          ? 1
          : 1 - clamp(this.bonus(interceptor, 'damageReduction', context), -100, 90) / 100;
        const exposure = 1 + Math.max(0, this.bonus(interceptor, 'vulnerability', context)) / 100;
        const capacity =
          ((bypassBarrier ? 0 : interceptor.barrier / barrierMultiplier) +
            interceptor.hp / healthMultiplier) /
          (defense * exposure);
        const portion = Math.min((incoming * clamp(percent, 0, 100)) / 100, budget, capacity);
        if (portion <= 0) continue;
        incoming -= portion;
        if (modifier.budgetKey && this.state.interceptBudgets)
          this.state.interceptBudgets[modifier.budgetKey] -= portion;
        else if (modifier.budget !== undefined) modifier.budget -= portion;
        const substitution = interceptor.side !== target.side;
        const provider = substitution ? this.actor(modifier.context.caster) : interceptor;
        if (provider) this.recordStatistic(provider, modifier.context.art, 'damageIntercepted', portion);
        this.damage(interceptor, portion, substitution && effect.kind === 'damage'
          ? { ...effect, targetting: undefined } : effect, substitution
          ? { ...modifier.context, target: interceptor.id, targetGroups: undefined, targetting: undefined, indirect: true }
          : { ...context, target: interceptor.id }, true);
        break;
      }
    }
    const exposure = trueDamage ? [] : this.contributions(target, 'vulnerability', context);
    const vulnerability =
      Math.max(
        0,
        exposure.reduce((sum, entry) => sum + entry.amount, 0),
      ) / 100;
    if (hostile) incoming *= 1 + vulnerability;
    const reductions = bypassDamageReduction
      ? []
      : this.contributions(target, 'damageReduction', context);
    const reduction =
      clamp(
        reductions.reduce((sum, entry) => sum + entry.amount, 0),
        -100,
        90,
      ) / 100;
    const beforeBarrier = target.barrier,
      beforeHealth = target.hp;
    const before = (raw: number) => {
      const value = splitDamage(raw, beforeBarrier, beforeHealth, effect.damageType, bypassBarrier);
      return value.barrier + value.health;
    };
    const potential = before(incoming);
    const loss = splitDamage(
      incoming * (1 - reduction),
      target.barrier,
      target.hp,
      effect.damageType,
      bypassBarrier,
    );
    // Barrier credits are paid when real hostile damage consumes a provider's layer.
    let absorbed = loss.barrier;
    for (const layer of target.barrierSources ?? []) {
      const used = Math.min(absorbed, layer.amount);
      layer.amount -= used;
      absorbed -= used;
      const provider = this.actor(layer.context.caster);
      if (hostile && provider && provider.id !== target.id)
        this.charge(provider, 'barrier', used, layer.context);
      if (absorbed <= EPSILON) break;
    }
    target.barrierSources = target.barrierSources?.filter((layer) => layer.amount > EPSILON);
    target.barrier -= loss.barrier;
    target.hp -= loss.health;
    if (hostile) target.hostileWounds = (target.hostileWounds ?? 0) + loss.health;
    const rescue = target.definition.arts.lifesaving;
    if (!target.lifesavingUsed && rescue?.lifesavingFloor && target.hp <= 0) {
      target.hp = target.base.maxhp * rescue.lifesavingFloor;
      this.lifesaving(target, true);
    }
    const actual = loss.barrier + loss.health;
    if (actual <= 0) return false;
    this.recordStatistic(target, context.art, 'damageTaken', actual);
    target.damageTakenBySource ??= {};
    target.damageTakenBySource[context.caster] =
      (target.damageTakenBySource[context.caster] ?? 0) + actual;
    if (hostile) {
      this.recordStatistic(caster, context.art, 'damage', actual);
      this.supportCredit(reductions, Math.max(0, potential - actual), target, 'prevention');
      if (!redirected && weakness > 0)
        this.supportCredit(
          suppression,
          Math.max(0, before(incoming / (1 - weakness)) - potential),
          target,
          'prevention',
        );
      const boosts = context.damageSources ?? this.contributions(caster, 'damageBoost', context);
      const positive = boosts.filter((entry) => entry.amount > 0);
      const totalBoost = positive.reduce((sum, entry) => sum + entry.amount, 0) / 100;
      const externalBoost =
        positive
          .filter((entry) => entry.context.caster !== this.owner(caster).id)
          .reduce((sum, entry) => sum + entry.amount, 0) / 100;
      // Partition the realized uplift once between outgoing boosts and exposure.
      const boostUplift = ((actual / (1 + vulnerability)) * externalBoost) / (1 + totalBoost);
      const exposureUplift = (actual * vulnerability) / (1 + vulnerability);
      this.supportCredit(
        positive.filter((entry) => entry.context.caster !== this.owner(caster).id),
        boostUplift,
        caster,
        'enhancement',
      );
      this.supportCredit(exposure, exposureUplift, caster, 'enhancement');
    }
    const event = {
      ...context.event,
      amount: actual,
      healthLost: loss.health,
      barrierLost: loss.barrier,
      attacker: context.caster,
      victim: target.id,
      direct: Number(hostile && !context.indirect),
      hostile: Number(hostile),
      independentCurse: Number(context.independentCurse === true),
      trueDamage: Number(trueDamage),
    };
    const hitContext = { ...context, event };
    if (hostile && actual > 0 && target.creation?.reflection) {
      this.reflectionResource(target, 'damageTaken', hitContext);
      const remaining = target.variables.reflectionHitsRemaining ?? target.creation.reflection.hits;
      target.variables.reflectionHitsRemaining = Math.max(0, remaining - 1);
      if (target.variables.reflectionHitsRemaining === 0) target.hp = 0;
    }
    this.visual(effect.kind, context, target, actual, effect);
    this.lifesaving(target);
    if (hostile) this.emit(caster, 'damageDealt', hitContext);
    this.emit(target, hostile ? 'damageTaken' : 'selfHarm', hitContext);
    if (event.direct) this.emit(target, 'directHitTaken', hitContext);
    if (hostile) {
      this.charge(target, 'damageTaken', actual, hitContext);
      const boosts = context.damageSources ?? this.contributions(caster, 'damageBoost', hitContext);
      const excluded = boosts
        .filter((entry) => entry.context.excludedCharge.includes(this.owner(caster).id))
        .reduce((sum, entry) => sum + Math.max(0, entry.amount), 0);
      const allBoost = boosts.reduce((sum, entry) => sum + Math.max(0, entry.amount), 0);
      this.charge(
        caster,
        'damageDealt',
        actual * (1 - excluded / (100 + allBoost)) * (context.damageChargeFraction ?? 1),
        hitContext,
      );
    }
    if (target.hp <= 0) this.defeat(target, hitContext);
    return true;
  }

  private defeat(unit: BattleActor, context?: EffectContext): void {
    if (unit.defeated) return;
    unit.hp = 0;
    unit.defeated = true;
    unit.cast = undefined;
    const ownContext = context ?? this.context(unit, unit.definition.arts.martial, unit);
    this.emit(unit, 'defeated', ownContext);
    if (context) {
      const caster = this.actor(context.caster);
      if (caster && caster.side !== unit.side) {
        this.recordStatistic(caster, context.art, 'kills', 1);
        if (unit.ownerId === undefined) this.grantQi(caster, finisherKillQi, context);
      }
    }
    this.visual('defeat', ownContext, unit);
    if (unit.ownerId && unit.creation) {
      const owner = this.actor(unit.ownerId);
      if (owner) owner.rebuildAt[unit.creation.name] = this.time + (unit.rebuildDelay ?? 0);
    }
    for (const creation of this.live())
      if ((creation.ownerId === unit.id && creation.endsOnOwnerDefeat) ||
        creation.reflectionOf === unit.id) this.defeat(creation);
  }

  private creationFamily(caster: BattleActor, definition: BattleCreation): BattleActor[] {
    return this.live().filter(
      (unit) =>
        unit.ownerId === caster.id &&
        unit.creation &&
        (definition.family
          ? unit.creation.family === definition.family
          : unit.creation.name === definition.name),
    );
  }

  private summon(
    effect: Extract<BattleArtEffect, { kind: 'summon' }>,
    context: EffectContext,
    target: BattleActor,
  ): void {
    const caster = this.actor(context.caster),
      definition = effect.unit;
    if (
      !caster ||
      caster.hp <= 0 ||
      (!effect.ignoreRebuild && (caster.rebuildAt[effect.unit.name] ?? 0) > this.time)
    )
      return;
    const sameKind = this.live().filter(
      (unit) => unit.ownerId === caster.id && unit.creation?.name === definition.name,
    );
    const count = Math.min(
      Math.max(0, Math.floor(this.amount(effect.amount, context, target))),
      Math.max(0, effect.maxActive - sameKind.length),
    );
    for (let index = 0; index < count; index++) {
      if (
        definition.familyLimit !== undefined &&
        this.creationFamily(caster, definition).length >= definition.familyLimit
      )
        break;
      const enemy = this.rank(
        this.live().filter((entry) => entry.side !== caster.side),
        definition.placement === 'betweenTargetAndEnemy' ? target : caster,
      )[0];
      const angle = enemy
        ? Math.atan2(enemy.position.y - target.position.y, enemy.position.x - target.position.x)
        : 0;
      const center =
        definition.placement === 'atTarget'
          ? target.position
          : definition.behaviour === 'pursue' && target.side === caster.side
          ? {
              x: target.position.x + Math.cos(angle) * 0.4 - Math.sin(angle) * 0.9,
              y: target.position.y + Math.sin(angle) * 0.4 + Math.cos(angle) * 0.9,
            }
          : {
              x: target.position.x + (caster.side === 'ally' ? -1.3 : 1.3),
              y: target.position.y,
            };
      let position: BattlePosition | undefined;
      if (
        definition.placement === 'betweenTargetAndEnemy' &&
        target.side === caster.side &&
        enemy
      ) {
        const reach = BATTLE_RANGE[getBattleTargetRange(definition.arts.martial.targetting)];
        const length = distance(target.position, enemy.position);
        const fraction = length > EPSILON ? Math.min(0.5, reach / length) : 0;
        const between = {
          x: target.position.x + (enemy.position.x - target.position.x) * fraction,
          y: target.position.y + (enemy.position.y - target.position.y) * fraction,
        };
        const withinGuardRange = (point: BattlePosition) =>
          distance(point, target.position) <= reach + EPSILON;
        // Prefer a free point that reaches both units. If they are too far apart
        // or their shared area is blocked, preserve protection of the ally.
        position =
          this.openPosition(
            between,
            undefined,
            (point) => withinGuardRange(point) && distance(point, enemy.position) <= reach + EPSILON,
            definition,
          ) ?? this.openPosition(between, undefined, withinGuardRange, definition);
      } else position = this.openPosition(center, undefined, undefined, definition);

      if (!position) break;
      const nativeContext = {
        ...context,
        values: {
          ...context.values,
          power: definition.reflection?.copyMartial && target.side === caster.side
            ? target.power : caster.base.power,
        },
      };
      const reflected = definition.reflection?.source === 'target' && target.side === caster.side
        ? target : caster;
      const reflectedMartial: BattleArt | undefined = definition.reflection?.copyMartial
        ? {
            ...reflected.definition.arts.martial,
            costs: undefined,
            requirements: undefined,
            condition: undefined,
            triggeredEffects: undefined,
            effects: reflected.definition.arts.martial.effects.filter(effect =>
              effect.kind !== 'summon' && !(effect.kind === 'createBuff' &&
                effect.buff.name === getBattleArtResource(reflected.definition.arts.martial))),
          }
        : undefined;
      const stats = {
        maxhp: Math.max(1, this.amount(definition.stats.maxhp, nativeContext)),
        power: Math.max(0, this.amount(definition.stats.power, nativeContext)),
        maxbarrier: Math.max(0, this.amount(definition.stats.maxbarrier, nativeContext)),
        speed: Math.max(0, this.amount(definition.stats.speed, nativeContext)),
      };
      const creation = this.addActor(
        {
          name: definition.name,
          displayName: definition.displayName,
          image: definition.reflection ? reflected.definition.image : definition.image,
          scale: definition.scale,
          yieldsToUnits: definition.yieldsToUnits,
          realm: caster.definition.realm,
          primarySchool: definition.school,
          arts: reflectedMartial ? { martial: reflectedMartial } : definition.arts,
          stats,
        },
        caster.side,
        position,
      );
      creation.ownerId = caster.id;
      creation.creation = definition;
      creation.creationNextTicks = (definition.intervalEffects ?? []).map(
        (periodic) => this.time + periodic.interval,
      );
      creation.variables = { ...definition.additionalVariables };
      if (definition.reflection) {
        creation.reflectionOf = reflected.id;
        creation.variables.reflectionHitsRemaining = definition.reflection.hits;
      }
      for (const periodic of definition.intervalEffects ?? [])
        if (periodic.immediate)
          this.effects(periodic.effects, {
            ...this.context(caster, creation.definition.arts.martial, creation),
            targetting: definition.targetting,
            origin: creation.id,
            release: this.id(),
            excludedCharge: [...context.excludedCharge],
            values: { power: creation.power },
          });
      creation.expiresAt = effect.duration
        ? this.time + this.amount(effect.duration, context)
        : undefined;
      creation.endsOnOwnerDefeat = effect.endsOnSourceDefeat;
      creation.rebuildDelay = effect.rebuildDelay;
      creation.excludedCharge = [...context.excludedCharge];
      if (definition.behaviour === 'guard') creation.guardTarget = target.id;
      if (this.time >= 90) creation.healthCeiling = creation.maxhp;
      this.enforceCeiling(creation);
      this.visual('summon', context, creation);
    }
  }

  legalPlacement(
    position: BattlePosition,
    deployment = false,
    ignore?: number,
    body?: Pick<
      BattleUnitDefinition,
      'scale' | 'collisionScale' | 'yieldsToUnits'
    >,
  ): boolean {
    const encounter = this.state.encounter;
    body ??= ignore ? this.actor(ignore)?.definition : undefined;
    const radius = UNIT_RADIUS * (body?.collisionScale ?? body?.scale ?? 1);
    const area = deployment
      ? encounter.deploymentArea
      : { x: 0, y: 0, width: encounter.width, depth: encounter.depth };
    if (!(
      Number.isFinite(position.x) &&
      Number.isFinite(position.y) &&
      position.x >= area.x + radius &&
      position.x <= area.x + area.width - radius &&
      position.y >= area.y + radius &&
      position.y <= area.y + area.depth - radius
    ))
      return false;
    for (const unit of this.state.actors) {
      if (
        !(unit.hp > 0) ||
        unit.defeated ||
        unit.id === ignore ||
        (unit.definition.yieldsToUnits && !body?.yieldsToUnits)
      )
        continue;
      const separation =
        radius +
        UNIT_RADIUS *
          (unit.definition.collisionScale ?? unit.definition.scale ?? 1);
      const dx = unit.position.x - position.x,
        dy = unit.position.y - position.y;
      // Most actors are outside this footprint. Keep the exact radial test for
      // nearby actors without allocating a live-unit array for each probe.
      if (Math.abs(dx) >= separation || Math.abs(dy) >= separation) continue;
      if (!(Math.hypot(dx, dy) >= separation - EPSILON)) return false;
    }
    return true;
  }

  private openPosition(
    position: BattlePosition,
    ignore?: number,
    accepts: (point: BattlePosition) => boolean = () => true,
    body?: Pick<BattleUnitDefinition, 'scale' | 'collisionScale' | 'yieldsToUnits'>,
  ): BattlePosition | undefined {
    if (accepts(position) && this.legalPlacement(position, false, ignore, body)) return { ...position };
    for (let ring = 1; ring <= 5; ring++)
      for (let index = 0; index < 16; index++) {
        const angle = (index * Math.PI) / 8,
          radius = ring * 0.6;
        const candidate = {
          x: position.x + Math.cos(angle) * radius,
          y: position.y + Math.sin(angle) * radius,
        };
        if (accepts(candidate) && this.legalPlacement(candidate, false, ignore, body)) return candidate;
      }
    return undefined;
  }

  /** Existing overlaps must be able to shrink over several movement steps. */
  private canMoveTo(unit: BattleActor, point: BattlePosition): boolean {
    if (this.legalPlacement(point, false, unit.id)) return true;
    const radius =
      UNIT_RADIUS *
      (unit.definition.collisionScale ?? unit.definition.scale ?? 1);
    const { width, depth } = this.state.encounter;
    if (
      !Number.isFinite(point.x) ||
      !Number.isFinite(point.y) ||
      point.x < radius ||
      point.x > width - radius ||
      point.y < radius ||
      point.y > depth - radius
    )
      return false;
    let before = 0,
      after = 0;
    for (const other of this.state.actors) {
      if (
        !(other.hp > 0) ||
        other.defeated ||
        other.id === unit.id ||
        (other.definition.yieldsToUnits && !unit.definition.yieldsToUnits)
      )
        continue;
      const separation =
        radius +
        UNIT_RADIUS *
          (other.definition.collisionScale ?? other.definition.scale ?? 1);
      if (
        Math.abs(unit.position.x - other.position.x) < separation &&
        Math.abs(unit.position.y - other.position.y) < separation
      )
        before +=
          Math.max(
            0,
            separation - distance(unit.position, other.position) - EPSILON,
          ) ** 2;
      if (
        Math.abs(point.x - other.position.x) < separation &&
        Math.abs(point.y - other.position.y) < separation
      )
        after +=
          Math.max(0, separation - distance(point, other.position) - EPSILON) **
          2;
    }
    return after + EPSILON * EPSILON < before;
  }

  private landing(
    unit: BattleActor,
    target: BattleActor,
    flank: boolean,
  ): BattlePosition | undefined {
    const angle =
      Math.atan2(unit.position.y - target.position.y, unit.position.x - target.position.x) +
      (flank ? Math.PI : 0);
    const separation = Math.max(
      0.9,
      UNIT_RADIUS * ((unit.definition.collisionScale ?? unit.definition.scale ?? 1) +
        (target.definition.collisionScale ?? target.definition.scale ?? 1)) + EPSILON,
    );
    for (const offset of [0, 0.4, -0.4, 0.8, -0.8]) {
      const point = {
        x: target.position.x + Math.cos(angle + offset) * separation,
        y: target.position.y + Math.sin(angle + offset) * separation,
      };
      if (this.legalPlacement(point, false, unit.id)) return point;
    }
    return undefined;
  }

  private escapePosition(unit: BattleActor, amount = 2): BattlePosition | undefined {
    const enemy = this.rank(
      this.live().filter((target) => target.side !== unit.side),
      unit,
    )[0];
    if (!enemy) return;
    const angle = Math.atan2(
      unit.position.y - enemy.position.y,
      unit.position.x - enemy.position.x,
    );
    for (const offset of [0, 0.5, -0.5, 1, -1]) {
      const destination = {
        x: unit.position.x + Math.cos(angle + offset) * amount,
        y: unit.position.y + Math.sin(angle + offset) * amount,
      };
      if (
        this.legalPlacement(destination, false, unit.id) &&
        distance(destination, enemy.position) > distance(unit.position, enemy.position)
      )
        return destination;
    }
    return undefined;
  }

  private movementDestination(
    effect: Extract<BattleArtEffect, { kind: 'move' }>,
    context: EffectContext,
    target: BattleActor,
  ): BattlePosition | undefined {
    const unit = this.actor(context.origin);
    if (!unit || unit.hp <= 0) return;
    const amount = Math.max(0, this.amount(effect.amount, context, target));
    if (effect.mode === 'retreat') return this.escapePosition(unit, amount);
    if (effect.mode === 'flank') return this.landing(unit, target, true);
    if (effect.mode === 'jumpToEnemy') {
      if (distance(unit.position, target.position) <= BATTLE_RANGE.touch) return;
      const landing = this.landing(unit, target, false);
      if (!landing) return;
      const length = distance(unit.position, landing);
      const ratio = length > EPSILON ? Math.min(1, amount / length) : 0;
      const point = {
        x: unit.position.x + (landing.x - unit.position.x) * ratio,
        y: unit.position.y + (landing.y - unit.position.y) * ratio,
      };
      return this.legalPlacement(point, false, unit.id) ? point : undefined;
    }
    const mover = effect.mode === 'pull' || effect.mode === 'knockback' ? target : unit;
    const field =
      effect.mode === 'pull' && effect.field
        ? this.state.fields.find(
            (entry) =>
              entry.context.caster === context.caster &&
              entry.effect.identity === effect.field &&
              (entry.expires === undefined || entry.expires > this.time),
          )
        : undefined;
    if (effect.mode === 'pull' && effect.field && !field) return;
    if (effect.mode === 'pull' && !field) {
      if (distance(mover.position, unit.position) <= BATTLE_RANGE.touch) return;
      const landing = this.landing(mover, unit, false);
      if (!landing) return;
      const length = distance(mover.position, landing);
      const ratio = length > EPSILON ? Math.min(1, amount / length) : 0;
      const point = {
        x: mover.position.x + (landing.x - mover.position.x) * ratio,
        y: mover.position.y + (landing.y - mover.position.y) * ratio,
      };
      return this.legalPlacement(point, false, mover.id) ? point : undefined;
    }
    const destination =
      effect.mode === 'pull'
        ? (field?.position ?? unit.position)
        : effect.mode === 'knockback'
          ? {
              x: target.position.x * 2 - unit.position.x,
              y: target.position.y * 2 - unit.position.y,
            }
          : target.position;
    const length = distance(mover.position, destination);
    if (length < EPSILON) return;
    const ratio = Math.min(amount, length) / length;
    const point = {
      x: mover.position.x + (destination.x - mover.position.x) * ratio,
      y: mover.position.y + (destination.y - mover.position.y) * ratio,
    };
    if (this.legalPlacement(point, false, mover.id)) return point;
    if (field) {
      const nearby = this.openPosition(point, mover.id);
      if (
        nearby &&
        distance(mover.position, nearby) <= amount + EPSILON &&
        distance(nearby, destination) < length - EPSILON
      )
        return nearby;
    }
    return undefined;
  }

  private walk(unit: BattleActor, unavailable?: ReadonlySet<BattleArt>): void {
    if (unit.creation?.behaviour === 'stationary') return;
    if (unit.guardUntil !== undefined && unit.guardUntil <= this.time) {
      unit.guardTarget = undefined;
      unavailable = undefined;
    }
    if (unit.stunUntil > this.time || unit.cast) return;
    let target: BattleActor | undefined,
      desiredRange = 0;
    const guard = unit.guardTarget ? this.actor(unit.guardTarget) : undefined;
    const guarding =
      guard &&
      guard.hp > 0 &&
      this.condition(
        unit.creation?.guardCondition,
        this.context(unit, unit.definition.arts.martial, guard),
        guard,
      );
    if (guarding && guard && distance(unit.position, guard.position) > 0.85) {
      target = guard;
      desiredRange = 0.7;
    } else {
      for (const slot of slots) {
        const art = unit.definition.arts[slot];
        if (!art || (art.trigger === 'battleStart' && unit.openingChecked)) continue;
        const targetting = getBattleTargetting(art);
        if (!unavailable?.has(art) && this.select(unit, art, true)) continue;
        const candidate = this.select(unit, art, false);
        if (
          !candidate ||
          distance(unit.position, candidate.position) <=
            BATTLE_RANGE[getBattleTargetRange(targetting)] + EPSILON
        )
          continue;
        target = candidate;
        desiredRange = BATTLE_RANGE[getBattleTargetRange(targetting)] * 0.95;
        if (unit.approach?.art === art.name) {
          const prior = this.actor(unit.approach.target);
          if (
            prior &&
            prior.hp > 0 &&
            this.condition(art.condition, this.context(unit, art, prior), prior) &&
            this.affordable(unit, art, prior, this.context(unit, art, prior))
          )
            target = prior;
        }
        unit.approach = { art: art.name, target: target.id };
        break;
      }
    }
    if (!target) return;
    const angle = Math.atan2(
      target.position.y - unit.position.y,
      target.position.x - unit.position.x,
    );
    const amount = Math.min(
      unit.speed * BATTLE_STEP,
      Math.max(0, distance(unit.position, target.position) - desiredRange),
    );
    for (const offset of [0, 0.55, -0.55, 1.1, -1.1]) {
      const point = {
        x: unit.position.x + Math.cos(angle + offset) * amount,
        y: unit.position.y + Math.sin(angle + offset) * amount,
      };
      if (guarding && guard && target !== guard && distance(point, guard.position) > 1) continue;
      if (this.canMoveTo(unit, point)) {
        unit.position = point;
        break;
      }
    }
  }

  private separate(): void {
    const units = this.live();
    const { width, depth } = this.state.encounter;
    for (let i = 0; i < units.length; i++)
      for (let j = i + 1; j < units.length; j++) {
        const a = units[i],
          b = units[j];
        const dx = b.position.x - a.position.x,
          dy = b.position.y - a.position.y;
        const aScale = a.definition.collisionScale ?? a.definition.scale ?? 1;
        const bScale = b.definition.collisionScale ?? b.definition.scale ?? 1;
        const spacing = Math.max(
          UNIT_RADIUS * (aScale + bScale),
          Math.min(UNIT_SPACING, (UNIT_SPACING * (aScale + bScale)) / 2),
        );
        if (Math.abs(dx) >= spacing || Math.abs(dy) >= spacing) continue;
        const length = Math.hypot(dx, dy);
        const yielding =
          a.definition.yieldsToUnits !== b.definition.yieldsToUnits &&
          (a.definition.yieldsToUnits || b.definition.yieldsToUnits)
            ? a.definition.yieldsToUnits
              ? a
              : b
            : undefined;
        if (length >= spacing) continue;
        const push = yielding
          ? Math.max(
              (spacing - length) * 0.7,
              UNIT_RADIUS * (aScale + bScale) - length + EPSILON,
            )
          : (spacing - length) * 0.35;
        for (const unit of [a, b]) {
          // Smaller bodies cannot displace larger ones during crowd separation.
          if (unit === a ? aScale > bScale : bScale > aScale) continue;
          if (yielding && unit !== yielding) continue;
          if (
            unit.creation?.behaviour === 'stationary' ||
            (!unit.definition.yieldsToUnits &&
              (unit.speed <= 0 || unit.cast || unit.stunUntil > this.time))
          )
            continue;
          const direction = unit === a ? -1 : 1;
          const radius =
            UNIT_RADIUS *
            (unit.definition.collisionScale ?? unit.definition.scale ?? 1);
          const point = {
            x: clamp(
              unit.position.x +
                (length > EPSILON ? dx / length : 1) * push * direction,
              radius,
              width - radius,
            ),
            y: clamp(
              unit.position.y +
                (length > EPSILON ? dy / length : 0) * push * direction,
              radius,
              depth - radius,
            ),
          };
          if (this.canMoveTo(unit, point)) unit.position = point;
        }
      }
  }

  private enforceCeiling(unit: BattleActor): void {
    if (this.pressureTime < 90) return;
    unit.healthCeiling ??= unit.hp;
    unit.hp = Math.min(unit.hp, unit.healthCeiling * desperation(this.pressureTime).ceiling);
    if (this.pressureTime >= 110 - EPSILON || unit.hp <= EPSILON) this.defeat(unit);
  }

  private replenishEnemies(): void {
    const waves = this.state.encounter.waves ?? [];
    if (this.state.waves.length >= waves.length) return;
    let livingEnemies = 0;
    let alliesAlive = false;
    for (const unit of this.state.actors) {
      if (unit.hp <= 0 || unit.defeated) continue;
      if (unit.side === 'ally') alliesAlive = true;
      else if (unit.ownerId === undefined) livingEnemies++;
    }
    if (!alliesAlive) return;
    const nextIndex = waves.findIndex((_, index) => !this.state.waves.includes(index));
    const next = waves[nextIndex];
    if (next.enemiesBelow !== undefined) {
      if (livingEnemies < next.enemiesBelow) {
        this.addEnemies(next.units);
        this.state.waves.push(nextIndex);
      }
      return;
    }
    let missing = Math.ceil(this.state.encounter.enemies.length / 4) - livingEnemies;
    if (missing <= 0) return;
    const used = (this.state.reinforcementUsed ??= {});
    // Take the latest reserves first, preserving the next scheduled arrival and its timer.
    for (let index = waves.length - 1; index >= 0 && missing > 0; index--) {
      if (this.state.waves.includes(index)) continue;
      const wave = waves[index];
      if (wave.enemiesBelow !== undefined) continue;
      const remaining = wave.units.length - (used[index] ?? 0);
      const amount = Math.min(missing, remaining);
      if (amount > 0) this.addEnemies(wave.units.slice(remaining - amount, remaining));
      missing -= amount;
      if (amount === remaining) {
        this.state.waves.push(index);
        delete used[index];
      } else used[index] = (used[index] ?? 0) + amount;
    }
  }

  private step(): void {
    this.state.tick++;
    this.eventCount = 0;
    // Advance action timers only for the part of this step spent unstunned.
    // Keep the cast context and paid resources so preparation resumes intact.
    const previousTime = this.time - BATTLE_STEP;
    for (const unit of this.live()) {
      const paused = Math.min(BATTLE_STEP, Math.max(0, unit.stunUntil - previousTime));
      if (paused <= 0) continue;
      if (unit.cast) {
        unit.cast.starts += paused;
        unit.cast.ends += paused;
      }
      if (unit.nextAction > previousTime) unit.nextAction += paused;
    }
    if (this.state.waves.length < (this.state.encounter.waves?.length ?? 0)) {
      const livingEnemies = this.state.actors.reduce(
        (count, unit) =>
          count +
          Number(
            unit.side === 'enemy' && unit.hp > 0 && !unit.defeated && unit.ownerId === undefined,
          ),
        0,
      );
      this.state.reinforcementTime =
        (this.state.reinforcementTime ?? previousTime) +
        BATTLE_STEP * reinforcementRate(this.state.encounter.enemies.length, livingEnemies);
    }
    for (const [index, wave] of (this.state.encounter.waves ?? []).entries())
      if (
        !this.state.waves.includes(index) &&
        wave.delay !== undefined &&
        (wave.enemiesBelow === undefined ||
          index ===
            this.state.encounter.waves?.findIndex(
              (_, earlier) => !this.state.waves.includes(earlier),
            )) &&
        wave.delay <= (this.state.reinforcementTime ?? this.time) + EPSILON
      ) {
        this.addEnemies(
          wave.units.slice(0, wave.units.length - (this.state.reinforcementUsed?.[index] ?? 0)),
        );
        this.state.waves.push(index);
        if (this.state.reinforcementUsed) delete this.state.reinforcementUsed[index];
      }
    for (const unit of this.live()) {
      unit.modifiers = unit.modifiers.filter(
        (modifier) =>
          modifier.expires > this.time &&
          (modifier.kind !== 'dodge' || modifier.hits === undefined || modifier.hits > 0) &&
          (modifier.kind !== 'amplify' || (modifier.uses > 0 && modifier.budget > 0)),
      );
      unit.statuses = unit.statuses.filter(
        (status) =>
          (status.expires === undefined || status.expires >= this.time - EPSILON) &&
          status.stacks > 0,
      );
      for (const [name, state] of Object.entries(unit.resources)) {
        if (state.expiresAt !== undefined && state.expiresAt <= this.time + EPSILON)
          this.consumeBuffStacks(unit, name, state.stacks);
        if (state.stacks <= 0) {
          state.nextEffectAt = undefined;
          continue;
        }
        const definition = this.catalogue.buffs[name];
        for (const [index, periodic] of (definition?.intervalEffects ?? []).entries()) {
          if ((state.nextEffectAt?.[index] ?? Infinity) > this.time + EPSILON) continue;
          if (state.nextEffectAt) state.nextEffectAt[index] += periodic.interval;
          const context = {
            ...this.context(unit, unit.definition.arts.martial, unit),
            targetting: definition?.targetting,
            buff: name,
            release: this.id(),
            values: { ...this.values(unit), ...state.variables },
            stacks: state.stacks,
            indirect: true,
          };
          if (this.condition(periodic.condition, context, unit))
            if (periodic.source === 'applier') {
              for (const source of Object.values(state.sources ?? {}).filter((source) => source.stacks > 0))
                this.effects(periodic.effects, {
                  ...source.context,
                  art: periodic.vfx
                    ? { ...source.context.art, name: definition.inscription ? `${definition.name} Activation` : definition.name, type: 'martial', vfx: periodic.vfx }
                    : source.context.art,
                  targetting: definition?.targetting,
                  targetGroups: undefined,
                  origin: unit.id,
                  target: unit.id,
                  position: undefined,
                  release: context.release,
                  buff: name,
                  values: { ...source.context.values, ...state.variables },
                  stacks: source.stacks,
                  indirect: true,
                });
            } else if (periodic.origin === 'owned') {
              for (const creation of this.live().filter((entry) => entry.ownerId === unit.id))
                this.effects(periodic.effects, {
                  ...context,
                  origin: creation.id,
                  target: creation.id,
                });
            } else this.effects(periodic.effects, context);
        }
      }
      for (const status of [...unit.statuses])
        for (const [index, periodic] of (status.definition.intervalEffects ?? []).entries()) {
          if (status.nextTicks[index] > this.time + EPSILON) continue;
          status.nextTicks[index] += periodic.interval;
          const context = {
            ...status.context,
            targetting: status.definition.targetting,
            origin: unit.id,
            target: unit.id,
            status: status.id,
            buff: status.definition.name,
            stacks: status.stacks,
            statusValues: status.variables,
            cohort: status.cohort,
            indirect: true,
          };
          if (!this.condition(periodic.condition, context, unit)) continue;
          if (periodic.once)
            unit.statuses = unit.statuses.filter(entry => entry.id !== status.id);
          if (periodic.origin === 'owned') {
            for (const creation of this.live().filter((entry) => entry.ownerId === unit.id))
              this.effects(periodic.effects, {
                ...context,
                origin: creation.id,
                target: creation.id,
              });
          } else this.effects(periodic.effects, context);
        }
      if (unit.creation) {
        if (unit.creation.diesWithoutTargets) {
          const art = unit.definition.arts.martial;
          const targets = this.selectTargetBatches(
            art.targetting,
            this.context(unit, art, unit),
            [],
          );
          if (!targets.some((batch) => batch.targets.length > 0)) {
            this.defeat(unit);
            continue;
          }
        }
        const owner = unit.ownerId !== undefined ? this.actor(unit.ownerId) : undefined;
        for (const [index, periodic] of (unit.creation.intervalEffects ?? []).entries()) {
          if ((unit.creationNextTicks?.[index] ?? Infinity) > this.time + EPSILON) continue;
          if (unit.creationNextTicks) unit.creationNextTicks[index] += periodic.interval;
          if (owner)
            this.effects(periodic.effects, {
              ...this.context(owner, unit.definition.arts.martial, unit),
              targetting: unit.creation.targetting,
              origin: unit.id,
              target: unit.id,
              release: this.id(),
              values: { ...this.values(owner), power: unit.power },
              excludedCharge: [...unit.excludedCharge],
              indirect: true,
            });
        }
      }
      this.refresh(unit);
      if (unit.expiresAt !== undefined && unit.expiresAt <= this.time + EPSILON) this.defeat(unit);
      this.enforceCeiling(unit);
    }
    for (const field of [...this.state.fields]) {
      const caster = this.actor(field.context.caster);
      if (!caster || (field.effect.endsOnSourceDefeat && caster.hp <= 0)) {
        this.state.fields = this.state.fields.filter((entry) => entry.id !== field.id);
        continue;
      }
      const age = this.time - (field.starts ?? 0);
      if (field.effect.tracking) {
        const tracked = this.rank(
          this.candidates(caster, field.effect.tracking.target, field.context),
          { ...caster, position: field.position },
          field.effect.tracking.selection,
        )[0];
        if (tracked) {
          const length = distance(field.position, tracked.position);
          const ratio =
            length > EPSILON
              ? Math.min(1, (field.effect.tracking.speed * BATTLE_STEP) / length)
              : 0;
          field.position.x += (tracked.position.x - field.position.x) * ratio;
          field.position.y += (tracked.position.y - field.position.y) * ratio;
        }
      }
      if (
        field.nextTick <= this.time + EPSILON &&
        field.nextTick <= (field.expires ?? Infinity) + EPSILON
      ) {
        field.tick++;
        field.nextTick += field.effect.interval;
        if (field.effect.followsCaster) field.position = { ...caster.position };
        const context = {
          ...field.context,
          targetting: getBattleFieldTargetting(field.effect),
          targetGroups: undefined,
          approachPosition: undefined,
          position: field.position,
          tick: field.tick,
          age,
          field: field.id,
          indirect: field.context.indirect,
        };
        if (field.effect.evaluateEachTick) {
          context.values = this.values(caster);
          context.damageSources = this.contributions(caster, 'damageBoost', {
            ...context,
            event: { ...context.event, hostile: 1 },
          }).map((entry) => ({
            amount: entry.amount,
            context: { ...entry.context, damageSources: undefined },
          }));
          context.values.releasedDamageBoost = this.bonus(caster, 'damageBoost', {
            ...context,
            event: { ...context.event, hostile: 1 },
          });
        }
        this.effects(field.effect.effects, context);
      }
      if (field.expires !== undefined && field.expires < this.time - EPSILON)
        this.state.fields = this.state.fields.filter((entry) => entry.id !== field.id);
    }
    while (true) {
      this.state.effects.sort((a, b) => a.at - b.at || a.id - b.id);
      const next = this.state.effects[0];
      if (!next || next.at > this.time + EPSILON) break;
      this.state.effects.shift();
      this.resolve(next);
    }
    this.releaseResourceGrants();
    this.pulseTreasures();
    for (const unit of this.live()) {
      if (unit.cast && unit.cast.ends <= this.time + EPSILON && unit.stunUntil <= this.time)
        this.release(unit);
      if (unit.hp <= 0) continue;
      let unavailable: Set<BattleArt> | undefined;
      if (!unit.cast && unit.nextAction <= this.time + EPSILON && unit.stunUntil <= this.time) {
        this.lifesaving(unit);
        if (!unit.cast && unit.nextAction <= this.time + EPSILON) {
          const utility = unit.definition.arts.utility;
          let opening: BattleActor | undefined;
          if (!unit.openingChecked) {
            if (utility?.trigger === 'battleStart') {
              opening = this.select(unit, utility, true);
              // Keep the opening art available while approaching its target.
              // An impossible opening, such as a leap already in contact, is skipped.
              unit.openingChecked = !!opening || !this.select(unit, utility, false);
            } else unit.openingChecked = true;
          }
          if (opening && utility) this.start(unit, utility, opening);
          else
            for (const slot of slots) {
              const art = unit.definition.arts[slot];
              if (!art || art.trigger === 'battleStart') continue;
              const target = this.select(unit, art, true);
              if (target) {
                this.start(unit, art, target);
                unavailable = undefined;
                break;
              }
              // A failed selection remains valid until this actor changes the
              // battle. Walking can reuse it instead of evaluating the art twice.
              (unavailable ??= new Set()).add(art);
            }
        }
      }
      this.walk(unit, unavailable);
    }
    this.separate();
    this.replenishEnemies();
    if (
      this.state.desperationStartTime === undefined &&
      this.state.waves.length >= (this.state.encounter.waves?.length ?? 0)
    ) this.state.desperationStartTime = this.time;
    this.state.visuals = this.state.visuals.filter((event) => event.time >= this.time - 3);
    this.checkResult();
  }

  private checkResult(): void {
    const allies = this.live().some((unit) => unit.side === 'ally'),
      enemies = this.live().some((unit) => unit.side === 'enemy');
    const pendingWaves = this.state.waves.length < (this.state.encounter.waves?.length ?? 0);
    if (allies && (enemies || pendingWaves)) return;
    if (this.pressureTime < 110 - EPSILON && (allies || enemies)) {
      const livingSide = allies ? 'ally' : 'enemy';
      const pendingAttack = this.state.effects.some(
        (entry) =>
          entry.effect.kind === 'damage' &&
          this.actor(entry.context.caster)?.side !== livingSide &&
          !['self', 'source'].includes(
            this.targetGroup(entry.context, getBattleEffectTargetting(entry.effect)).target,
          ),
      );
      const damageIn = (context: EffectContext, effects: BattleArtEffect[]): boolean =>
        effects.some(
          (effect) =>
            (effect.kind === 'damage' &&
              !['self', 'source'].includes(
                this.targetGroup(context, getBattleEffectTargetting(effect)).target,
              )) ||
            (effect.kind === 'field' &&
              damageIn(
                {
                  ...context,
                  targetting: getBattleFieldTargetting(effect),
                },
                effect.effects,
              )),
        );
      const pendingField = this.state.fields.some(
        (field) =>
          this.actor(field.context.caster)?.side !== livingSide &&
          (!field.effect.endsOnSourceDefeat || (this.actor(field.context.caster)?.hp ?? 0) > 0) &&
          field.nextTick <= (field.expires ?? Infinity) + EPSILON &&
          damageIn(
            {
              ...field.context,
              targetting: getBattleFieldTargetting(field.effect),
            },
            field.effect.effects,
          ),
      );
      if (pendingAttack || pendingField) return;
    }
    const outcome = allies ? 'victory' : enemies || pendingWaves ? 'defeat' : 'mutualDefeat';
    this.state.result = {
      outcome,
      duration: this.time,
      rewards: structuredClone(this.state.encounter.rewards?.[outcome] ?? { items: [] }),
      units: this.state.actors.map((unit) => ({
        unitId: unit.id,
        rosterUnitId: unit.rosterUnitId,
        name: unit.definition.displayName ?? unit.definition.name,
        side: unit.side,
        summoned: unit.ownerId !== undefined,
        survived: unit.hp > 0,
        consequence:
          unit.rosterUnitId &&
          unit.hp <= 0 &&
          this.state.roster.find((entry) => entry.id === unit.rosterUnitId)?.source ===
            'innerWorldTroop'
            ? 'lost'
            : undefined,
        statistics: structuredClone(unit.statistics),
        artStatistics: structuredClone(unit.artStatistics ?? {}),
        damageTakenBySource: structuredClone(unit.damageTakenBySource ?? {}),
      })),
    };
  }
}
