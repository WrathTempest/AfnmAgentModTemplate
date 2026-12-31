import { forgeShardCannon } from '../../../data/techniques/weapon/4/forgeShardCannon';
import { splinterBoreBuff } from '../../../data/techniques/weapon/manual/6/splinterBore';
import { buffVisualTechnique, buffVfxEmitter } from '../../../combat/presentationVfx';
import { describe, expect, it, vi } from 'vitest';
import { meteorMassState } from '../../../data/vfx/states/combatStates';
import type { CurrentCombatState } from '../../../types/combat';
import type { EnemyEntity, CombatArtefact } from '../../../types/entity';
import type { Buff } from '../../../types/buff';
import type { CombatVfxCue } from '../../../types/combatVfx';
import { createEnemyCombatEntity } from '../../../util/createEnemyCombatEntity';
import { mutateCombatEntity } from '../../../util/mutateCombatEntity';
import { CombatPresentation, type ArenaEvent } from './playback';
import { CelestialBody } from './celestialBody';
import { captureArenaScene, collectArenaReleases } from './scene';
import { ArenaMotion } from './motion';
import { combatActorSize } from './portraitSize';
import playerReducer from '../../../store/slices/playerSlice';
import { beginRound, advanceRoundBurst, loseCombat, resolveBetweenRoundOutcome } from '../../../combat/combatActions';
import { cloneCombatState } from '../../../combat/cloneCombatState';
import { floatingBuffPlacement } from './buffPlacement';
import { ARENA_MAX_RATE, ARENA_MIN_RELEASE_GAP } from './timing';
import { selectTechniqueVfx } from '../vfx/techniqueVfx';
import { forgeDancingSword } from '../../../data/techniques/weapon/1/forgeDancingSword';
import { metalShard } from '../../../data/techniques/weapon/weapon';
import { executeBuff } from '../../../combat/effects/executeBuff';
import { executeArtefactTechnique, executeTechnique } from '../../../combat/executeTechnique';
import { guardianStar } from '../../../data/techniques/celestial/3/guardianStar';
import { searingLance } from '../../../data/techniques/celestial/1/searingLance';
import {
  sunlight,
  moonlight,
  eternalSunlight,
  eternalMoonlight,
} from '../../../data/techniques/celestial/celestial';
import { celestialCombatImages } from '../../../util/celestialCombatImage';
import { dualitySphere } from '../../../data/items/artefacts/dualitySphere';
import { calamityShard } from '../../../data/items/artefacts/calamityShard';
import { shashe } from '../../../data/monsters/coreFormation/shashe';
import { sunVfx } from '../../../data/vfx/techniques/sun';
import { moonVfx } from '../../../data/vfx/techniques/moon';
import { combatVfx } from '../../../data/vfx/vfx';
import { razorBlossom } from '../../../data/techniques/blossom/blossom';
import { ArenaScatter } from './scatter';
import { projectileMovement, projectileProgress, projectileSize } from '../vfx/projectileMotion';
import { tribulationBolt } from '../../../data/techniques/cloud/4/tribulationBolt';
import { thunderAspect } from '../../../data/techniques/cloud/cloud';
import { mirrored } from '../../../data/life/forms/tier1/illusionist';
import { serratedBlossom } from '../../../data/techniques/blossom/4/serratedTransmutation';
import { invokeInscriptions, strikeInscription } from '../../../data/life/forms/tier1/enlightened';
import { dreamLayer } from '../../../data/life/forms/tier1/illusionist';
import { cage1 } from '../../../data/monsters/flameOfTheFallen/cage1';
import { cage2 } from '../../../data/monsters/flameOfTheFallen/cage2';
import { cage3 } from '../../../data/monsters/flameOfTheFallen/cage3';
import { yinyingPillarWall } from '../../../data/monsters/mine/yinyingPillarWall';
import { sealedAzuriteBulwark } from '../../../data/monsters/coreFormation/sealedAzuriteBulwark';
import { scorchedSconce } from '../../../data/monsters/expedition/taiKongMonsters/scorchedSconce';

const enemy: EnemyEntity = {
  name: 'Arena test',
  image: 'idle.png',
  imageScale: 1,
  realm: 'coreFormation',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'medium',
  stances: [{ name: 'Test', techniques: [] }],
  stanceRotation: [],
  rotationOverrides: [],
  drops: [],
};
const cue = (): CombatVfxCue => ({
  attack: true,
  technique: {
    name: 'Arena hit',
    icon: '',
    type: 'fist',
    effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
  },
});
function fight(count = 1): CurrentCombatState {
  return {
    player: undefined,
    playerState: {
      ...createEnemyCombatEntity(enemy, {}),
      entityType: 'Player',
    },
    enemyState: createEnemyCombatEntity(enemy, {}),
    enemies: Array.from({ length: count }, () => ({ ...enemy })),
    breakthrough: undefined,
    playerStanceData: undefined,
    foughtEnemies: [],
    lastEnemyStance: undefined,
    currentPhase: 0,
    allPhases: [],
    phaseTransitioning: false,
    roundNum: 0,
    roundState: undefined,
    consumedPills: 0,
    playerEffectTracking: {},
    enemyEffectTracking: {},
    stanceTracking: {},
    partyStanceTracking: {},
    pillTracking: {},
    autoUseRowTracking: {},
    loot: [],
    kills: [],
    qi: 0,
    combatState: undefined,
    combatLog: [],
    gameFlags: {},
    precalculatedLoot: [],
    lootBurstTriggered: false,
    lootBurstQueue: [],
  };
}
function release(state: CurrentCombatState, source: 'playerState' | 'enemyState' = 'playerState') {
  const actor = state[source];
  if (!actor) throw new Error('Missing actor');
  actor.vfxCues = [cue()];
  actor.animations = ['Offensive', 'attack'];
}
function nextStartedFrame(
  playback: CombatPresentation,
  ready: (event: ArenaEvent) => boolean = () => true,
) {
  for (let i = 0; i < 300; i++) {
    const frame = playback.tick(0.01, 1, ready);
    if (frame.started.length) return frame;
  }
  throw new Error('No ready fighter released within its cadence window');
}
function buff(position: NonNullable<Buff['combatImage']>): Buff {
  return {
    name: position.position,
    icon: '',
    stats: undefined,
    canStack: true,
    stacks: 4,
    combatImage: position,
  };
}

describe('live combat presentation', () => {
  it('scrubs in place to a recorded impact and clears abandoned deaths and attacks before resuming', () => {
    const opening = fight(3);
    const strike = cloneCombatState(opening);
    if (!strike.enemyState) throw new Error('Missing enemy');
    mutateCombatEntity(strike.enemyState, (entity) => {
      entity.stats.hp -= 5;
    });
    release(strike);
    const playback = new CombatPresentation(opening);
    const motion = new ArenaMotion(42);
    motion.update(playback.tick(0), 0, false);
    const player = motion.bodies.get('player');
    if (!player) throw new Error('Missing player');
    player.position.x += 90;
    const x = player.position.x;
    const later = cloneCombatState(strike);
    if (!later.enemyState) throw new Error('Missing enemy');
    mutateCombatEntity(later.enemyState, (entity) => {
      entity.stats.hp = 0;
    });
    playback.capture(later);
    expect(playback.getSnapshot()).toBe(true);

    playback.seek(strike, opening);
    const impact = playback.tick(0);
    expect(impact).toMatchObject({ pending: 0, started: [], impacts: [], completed: [], scrubbed: true });
    expect(impact.layers.some(({ event, elapsed }) => event.attack && elapsed === event.contact)).toBe(true);
    expect(playback.tick(0.1)).toBe(impact);
    expect(playback.getSnapshot()).toBe(false);
    motion.update(impact, 0, false);
    expect(motion.bodies.get('player')).toBe(player);
    expect(player).toMatchObject({ pose: 'offensive', position: { x }, hit: 0 });
    expect(player.arrival).toBeUndefined();

    playback.seek(opening);
    const beginning = playback.tick(0);
    motion.update(beginning, 0, false);
    expect(beginning.layers).toHaveLength(0);
    expect(motion.bodies.get('player')).toBe(player);
    expect(player).toMatchObject({ pose: 'idle', position: { x }, hit: 0 });
    expect(player.arrival).toBeUndefined();
    expect(beginning.scene.actors.find((actor) => actor.id === beginning.scene.enemy)?.hp).toBe(opening.enemyState?.stats.hp);

    release(strike);
    playback.capture(strike);
    const resumed = nextStartedFrame(playback);
    expect(resumed.scrubbed).toBeUndefined();
    expect(resumed.started).toHaveLength(1);
    expect(resumed.started[0].deaths).toHaveLength(0);
  });

  it.each([false, true])(
    'advances celestial growth during continuous capture with attack readiness %s',
    (loaded) => {
      const state = fight();
      if (!state.playerState) throw new Error('Missing player');
      state.playerState.buffs = [{ ...sunlight, stacks: 1 }];
      const playback = new CombatPresentation(state);
      const visual = new CelestialBody();
      const initial = playback.tick(0);
      const playerId = initial.scene.player ?? '';
      visual.update(initial.celestialBodies?.get(playerId), 0, () => true);
      visual.update(initial.celestialBodies?.get(playerId), 0.5, () => true);
      let width = visual.samples()[0].size;
      for (let stacks = 2; stacks <= 100; stacks++) {
        state.playerState.buffs = [{ ...sunlight, stacks }];
        release(state);
        playback.capture(state);
        const frame = playback.tick(1 / 60, 1, () => loaded);
        expect(frame.pending).toBeGreaterThan(0);
        const target = frame.celestialBodies?.get(playerId);
        expect(target?.size).toBeCloseTo(260 * (1 + stacks * 0.03));
        visual.update(target, 1 / 60, () => true);
        if (stacks > 2) expect(visual.samples()[0].size).toBeGreaterThan(width);
        width = visual.samples()[0].size;
      }
      expect(width).toBeGreaterThan(800);
      for (let frameIndex = 0; frameIndex < 31; frameIndex++) {
        const frame = playback.tick(1 / 60, 1, () => loaded);
        visual.update(frame.celestialBodies?.get(playerId), 1 / 60, () => true);
      }
      expect(visual.samples()[0].size).toBe(1040);
      if (!loaded)
        expect(
          playback.tick(0).scene.actors.find((actor) => actor.id === playerId)?.buffs[0].stacks,
        ).toBe(1);
    },
  );

  it('captures one decorated sky body per owner from saved Eternal halos', () => {
    const state = fight();
    if (!state.playerState || !state.enemyState) throw new Error('Missing fighters');
    state.playerState.buffs = [
      { ...sunlight, stacks: 30 },
      { ...moonlight, stacks: 30 },
      { ...eternalSunlight, stacks: 108, combatImage: { position: 'halo', image: 'old-sun.png' } },
      {
        ...eternalMoonlight,
        stacks: 108,
        combatImage: { position: 'halo', image: 'old-moon.png' },
      },
    ];
    state.enemyState.buffs = [{ ...moonlight, stacks: 1 }];
    const scene = captureArenaScene(state, 1);
    const playerImages = scene.actors
      .find((actor) => actor.id === 'player')
      ?.buffs.flatMap((entry) => (entry.combatImage ? [entry.combatImage] : []));
    expect(playerImages).toHaveLength(1);
    expect(playerImages?.[0]).toMatchObject({
      position: 'floating',
      image: celestialCombatImages.eclipse[3],
    });
    const enemyImages = scene.actors
      .find((actor) => actor.side === 'enemy' && actor.kind === 'root')
      ?.buffs.flatMap((entry) => (entry.combatImage ? [entry.combatImage] : []));
    expect(enemyImages).toHaveLength(1);
    expect(enemyImages?.[0]).toMatchObject({ image: celestialCombatImages.moon[0] });
    expect(state.playerState.buffs[2].combatImage?.position).toBe('halo');
  });

  it('captures active Profane buffs that only define an icon', () => {
    const state = fight();
    const player = state.playerState;
    if (!player) throw new Error('Missing player');
    const profane: Buff = {
      name: 'New Profane',
      buffType: 'Profane',
      icon: 'new-profane.png',
      stacks: 1,
      canStack: false,
      stats: undefined,
    };
    player.buffs = [profane, { ...profane, name: 'Inactive Profane', stacks: 0 }];
    const actor = captureArenaScene(state, 1).actors.find((entry) => entry.id === 'player');
    expect(actor?.buffs).toHaveLength(1);
    expect(actor?.buffs[0]).toMatchObject(profane);
  });

  it('keeps beasts off arrival swords while allowing characters to ride', () => {
    const state = fight(2);
    let scene = captureArenaScene(state, 2);
    expect(scene.actors.find(actor => actor.id === scene.player)?.isCultivator).toBe(true);
    expect(scene.actors.find(actor => actor.id === scene.player)?.isCreature).toBe(false);
    expect(scene.actors.filter(actor => actor.side === 'enemy').every(actor => actor.isCreature)).toBe(true);
    expect(scene.actors.filter(actor => actor.side === 'enemy').every(actor => !actor.isCultivator)).toBe(true);
    if (!state.enemyState) throw new Error('Missing enemy');
    state.enemyState.isCharacter = true;
    scene = captureArenaScene(state, 2);
    expect(scene.actors.find(actor => actor.id === scene.enemy)?.isCultivator).toBe(true);
    expect(scene.actors.find(actor => actor.id === scene.enemy)?.isCreature).toBe(false);
  });

  it('retains instant combat attacks and emits the deciding defeat exactly once', () => {
    const state = fight();
    const playback = new CombatPresentation(state);
    if (!state.enemyState) throw new Error('Missing enemy');
    release(state);
    playback.capture(state);
    expect(playback.getSnapshot()).toBe(true);
    state.enemyState.stats.hp = 0;
    release(state);
    playback.capture(state);
    playback.setOutcome('victory');
    expect(playback.getSnapshot()).toBe(true);
    expect(playback.getResultSnapshot()).toBe(false);
    let deaths = 0;
    let attacks = 0;
    let defeatedEnemies = 0;
    for (let i = 0; i < 500; i++) {
      const frame = playback.tick(0.01);
      attacks += frame.started.filter(event => event.cue?.attack).length;
      deaths += frame.impacts.flatMap(event => event.deaths).length;
      defeatedEnemies += frame.impacts.filter(event => event.defeatedEnemy).length;
      if (deaths === 0) expect(playback.getResultSnapshot()).toBe(false);
    }
    expect(attacks).toBeGreaterThan(0);
    expect(deaths).toBe(1);
    expect(defeatedEnemies).toBe(1);
    expect(playback.getResultSnapshot()).toBe(true);
  });

  it('can show a settled outcome which has no death animation', () => {
    const playback = new CombatPresentation(fight());
    playback.setOutcome('defeat');
    expect(playback.getResultSnapshot()).toBe(true);
  });

  it('resolves the deciding hit even when its artwork never becomes ready', () => {
    const state = fight();
    const playback = new CombatPresentation(state);
    if (!state.enemyState) throw new Error('Missing opponent');
    state.enemyState.stats.hp = 0;
    release(state);
    playback.capture(state);
    playback.setOutcome('victory');
    expect(playback.tick(0.01, 1, () => false).started).toHaveLength(0);
    expect(playback.getResultSnapshot()).toBe(false);
    let deaths = 0;
    for (let i = 0; i < 600; i++) {
      const frame = playback.tick(1 / 60, 1, () => false);
      for (const impact of frame.impacts) deaths += impact.deaths.length;
    }
    expect(deaths).toBe(1);
    expect(playback.getResultSnapshot()).toBe(true);
    expect(playback.getSnapshot()).toBe(false);
  });

  it('opens results at the deciding impact while keeping remaining animations queued', () => {
    const state = fight();
    const playback = new CombatPresentation(state);
    if (!state.enemyState || !state.playerState) throw new Error('Missing actors');
    state.enemyState.stats.hp = 0;
    release(state);
    playback.capture(state);
    state.playerState.vfxCues = [
      { ...cue(), emitter: { kind: 'buff', name: 'Loading effect', avatar: false } },
    ];
    playback.capture(state);
    playback.setOutcome('victory');
    expect(playback.getResultSnapshot()).toBe(false);
    let sawDeath = false;
    for (let i = 0; i < 500 && !sawDeath; i++) {
      const frame = playback.tick(
        0.01,
        1,
        (event) => event.cue?.emitter?.name !== 'Loading effect',
      );
      sawDeath = frame.impacts.some((event) => event.deaths.length > 0);
      expect(playback.getResultSnapshot()).toBe(sawDeath);
    }
    expect(sawDeath).toBe(true);
    expect(playback.getSnapshot()).toBe(true);
    const starts: ArenaEvent[] = [];
    const completed: ArenaEvent[] = [];
    for (let i = 0; i < 500; i++) {
      const frame = playback.tick(0.01);
      starts.push(...frame.started);
      completed.push(...frame.completed);
    }
    expect(starts.some((event) => event.cue?.emitter?.name === 'Loading effect')).toBe(true);
    expect(completed.some((event) => event.cue?.emitter?.name === 'Loading effect')).toBe(true);
    expect(completed.some((event) => event.deaths.length > 0)).toBe(true);
    expect(playback.tick(0).compressed).toBe(0);
    expect(playback.getSnapshot()).toBe(false);
  });

  it('waits for the player death impact on defeat without waiting for its animation tail', () => {
    const state = fight();
    if (!state.playerState) throw new Error('Missing player');
    const playback = new CombatPresentation(state);
    state.playerState.stats.hp = 0;
    state.combatState = 'defeat';
    state.defeatReason = 'death';
    release(state, 'enemyState');
    playback.capture(state);
    playback.setOutcome('defeat');
    expect(playback.getResultSnapshot()).toBe(false);
    let sawDeath = false;
    for (let i = 0; i < 500 && !sawDeath; i++) {
      const frame = playback.tick(0.01);
      sawDeath = frame.impacts.some((event) => event.deaths.some((actor) => actor.id === 'player'));
      expect(playback.getResultSnapshot()).toBe(sawDeath);
    }
    expect(sawDeath).toBe(true);
    expect(playback.getSnapshot()).toBe(true);
  });

  it('keeps the player visible through intermediate HP changes until combat confirms defeat', () => {
    const state = fight();
    if (!state.playerState) throw new Error('Missing player');
    state.player = playerReducer(undefined, { type: '@@init' }).player;
    const playback = new CombatPresentation(state);
    const motion = new ArenaMotion(41);
    for (const hp of [-10, 100, 0]) {
      state.playerState.stats.hp = hp;
      release(state);
      playback.capture(state);
      let frame;
      do {
        frame = playback.tick(0.05);
        motion.update(frame, 0.05, true);
        expect(frame.impacts.flatMap((event) => event.deaths)).toHaveLength(0);
        expect(motion.visible(frame).some((body) => body.actor.id === 'player')).toBe(true);
      } while (frame.pending);
    }
    const round = beginRound(state);
    if (!round.roundState) throw new Error('Missing round');
    round.roundState.roundQueue = [{ kind: 'end' }];
    const finished = advanceRoundBurst(round);
    expect(finished.defeatReason).toBe('death');
    playback.capture(finished);
    let deaths = 0;
    let frame;
    do {
      frame = playback.tick(0.05);
      deaths += frame.impacts.flatMap((event) => event.deaths).length;
    } while (frame.pending);
    expect(deaths).toBe(1);
  });

  it('keeps the player on the field when combat ends by fleeing', () => {
    const state = loseCombat(fight());
    expect(state.combatState).toBe('defeat');
    expect(state.defeatReason).toBe('flee');
    expect(captureArenaScene(state, 1).actors.find((actor) => actor.id === 'player')?.alive).toBe(
      true,
    );
  });

  it('advances a boss phase on lethal damage and awards victory only after the final phase', () => {
    const setup = fight();
    setup.player = playerReducer(undefined, { type: '@@init' }).player;
    setup.allPhases = [enemy, { ...enemy, name: 'Second phase', image: 'second.png' }];
    const state = beginRound(setup);
    const player = state.playerState;
    if (!player || !state.roundState) throw new Error('Missing combat round');
    const playback = new CombatPresentation(state);
    const motion = new ArenaMotion();
    const opening = playback.tick(0);
    const bossId = opening.scene.enemy!;
    motion.update(opening, 0, true);
    const body = motion.bodies.get(bossId)!;
    body.position = { x: 896, y: 530 };
    const hit = {
      ...cue().technique,
      effects: [{ kind: 'damage', damageType: 'true', amount: { value: 1e9, stat: undefined } }],
    } satisfies CombatVfxCue['technique'];
    for (let phase = 0; phase <= 1; phase++) {
      const target = state.enemyState;
      if (!target) throw new Error('Missing boss');
      executeTechnique(
        hit,
        player,
        target,
        { techniques: [hit], used: [], doneUltimate: false },
        state,
        'combat',
      );
      expect(resolveBetweenRoundOutcome(state)).toBe(state);
      expect(state.combatState).toBeUndefined();
      expect(state.kills).toHaveLength(0);
      if (phase === 0) {
        expect(state.currentPhase).toBe(1);
        expect(state.phaseTransitioning).toBe(true);
        expect(state.enemyState?.stats.hp).toBeGreaterThan(0);
        expect(state.enemyState?.animations).not.toContain('spawn');
      }
      playback.capture(state);
    }
    state.roundState.roundQueue = [{ kind: 'end' }];
    const result = advanceRoundBurst(state);
    expect(result.combatState).toBe('victory');
    expect(result.kills).toHaveLength(1);
    expect(result.defeatReason).toBeUndefined();
    playback.setOutcome('victory');
    let sawShift = false;
    let sawNewForm = false;
    const defeated: string[] = [];
    const deaths: string[] = [];
    for (let tick = 0; tick < 400; tick++) {
      const frame = playback.tick(0.05);
      motion.update(frame, 0.05, true);
      if (frame.layers.some((layer) => layer.event.phaseShift?.id === bossId)) {
        sawShift = true;
        expect(motion.bodies.get(bossId)).toBe(body);
        expect(body.position).toEqual({ x: 896, y: 530 });
        expect(body.actor.portraits.idle.image).toBe('idle.png');
        expect(body.death).toBeUndefined();
        expect(playback.getResultSnapshot()).toBe(false);
      }
      if (frame.scene.enemyPhase === 1 && body.actor.alive) {
        sawNewForm = true;
        expect(motion.bodies.get(bossId)).toBe(body);
        expect(body.actor.portraits.idle.image).toBe('second.png');
      }
      for (const event of frame.impacts) {
        if (event.defeatedEnemy) defeated.push(event.defeatedEnemy);
        deaths.push(...event.deaths.map((actor) => actor.id));
      }
      if (!frame.pending) break;
    }
    expect(sawShift).toBe(true);
    expect(sawNewForm).toBe(true);
    expect(deaths).toEqual([bossId]);
    expect(defeated).toEqual([bossId]);
    expect(playback.getResultSnapshot()).toBe(true);
  });

  it.each([1, 2])('preserves simultaneous knockout precedence with %i enemies', (count) => {
    const setup = fight(count);
    setup.player = playerReducer(undefined, { type: '@@init' }).player;
    const state = beginRound(setup);
    if (!state.playerState || !state.enemyState || !state.roundState)
      throw new Error('Missing round');
    for (const fighter of [state.playerState, state.enemyState]) {
      mutateCombatEntity(fighter, (entity) => {
        entity.stats.hp = 0;
      });
    }
    expect(resolveBetweenRoundOutcome(state)).toBe(state);
    expect(state.combatState).toBeUndefined();
    state.roundState.roundQueue = [{ kind: 'end' }];
    const end = resolveBetweenRoundOutcome(advanceRoundBurst(state));
    expect(end.kills).toHaveLength(1);
    expect(end.combatState).toBe(count === 1 ? 'victory' : 'defeat');
    expect(end.defeatReason).toBe(count === 1 ? undefined : 'death');
    expect(resolveBetweenRoundOutcome(end)).toBe(end);
  });

  it('attaches Dream Layers to their owner without creating guardian actors or changing stacks', () => {
    const state = fight();
    if (!state.playerState) throw new Error('Missing player');
    state.playerState.buffs = [{ ...dreamLayer, stacks: 100 }];
    const scene = captureArenaScene(state, 1);
    expect(scene.actors.filter((actor) => actor.name === dreamLayer.name)).toHaveLength(0);
    expect(
      scene.actors.find((actor) => actor.id === 'player')?.buffs[0].combatImage?.position,
    ).toBe('shield');
    expect(state.playerState.buffs[0].stacks).toBe(100);
    if (dreamLayer.combatImage?.position !== 'shield') throw new Error('Missing dream shield');
    state.playerState.buffs = [
      {
        ...dreamLayer,
        stacks: 100,
        combatImage: { image: dreamLayer.combatImage.image, position: 'guardian' },
      },
    ];
    const legacyScene = captureArenaScene(state, 1);
    expect(legacyScene.actors.filter((actor) => actor.name === dreamLayer.name)).toHaveLength(0);
    expect(
      legacyScene.actors.find((actor) => actor.id === 'player')?.buffs[0].combatImage?.position,
    ).toBe('shield');
    expect(state.playerState.buffs[0].combatImage?.position).toBe('guardian');
    const playback = new CombatPresentation(state),
      motion = new ArenaMotion(41);
    motion.update(playback.tick(0), 0, false);
    expect([...motion.bodies.values()].some((body) => body.actor.kind === 'guardian')).toBe(false);
  });

  it('keeps the player moving in a long fight with stacked Dream Layers (#13466)', () => {
    const state = fight();
    if (!state.playerState) throw new Error('Missing player');
    state.playerState.buffs = [{ ...dreamLayer, stacks: 100 }];
    const playback = new CombatPresentation(state),
      motion = new ArenaMotion(41);
    let lateMovement = 0;
    for (let i = 0; i < 3600; i++) {
      if (i % 30 === 0) {
        release(state);
        playback.capture(state);
      }
      const previous = motion.bodies.get('player')?.position;
      motion.update(playback.tick(1 / 60), 1 / 60, false);
      const current = motion.bodies.get('player')?.position;
      if (i > 1800 && previous && current)
        lateMovement += Math.hypot(current.x - previous.x, current.y - previous.y);
    }
    expect(lateMovement).toBeGreaterThan(100);
  });

  it('keeps the fallen current opponent visible until the next round, then fades it', () => {
    const state = fight();
    if (!state.enemyState) throw new Error('Missing enemy');
    const playback = new CombatPresentation(state),
      motion = new ArenaMotion(7);
    motion.update(playback.tick(0), 0, true);
    state.enemyState.stats.hp = 0;
    release(state);
    playback.capture(state);
    let frame = playback.tick(0);
    for (let i = 0; i < 300; i++) {
      frame = playback.tick(0.01);
      motion.update(frame, 0.01, true);
    }
    expect(motion.visible(frame).some((body) => body.actor.id === 'enemy:0')).toBe(true);
    state.roundNum++;
    release(state);
    playback.capture(state);
    for (let i = 0; i < 300; i++) {
      frame = playback.tick(0.01);
      motion.update(frame, 0.01, true);
    }
    expect(motion.visible(frame).some((body) => body.actor.id === 'enemy:0')).toBe(false);
  });

  it('keeps the killing animation queued while its art is still loading', () => {
    const state = fight();
    const playback = new CombatPresentation(state);
    for (let i = 0; i < 30; i++) {
      release(state);
      playback.capture(state);
    }
    if (!state.enemyState) throw new Error('Missing enemy');
    state.enemyState.stats.hp = 0;
    playback.capture(state);
    playback.setOutcome('victory');
    const impacts: ArenaEvent[] = [];
    for (let i = 0; i < 90; i++) {
      impacts.push(...playback.tick(0.01, 0.05, () => false).impacts);
    }
    expect(playback.getSnapshot()).toBe(true);
    expect(playback.getResultSnapshot()).toBe(false);
    expect(impacts).toHaveLength(0);
    let deaths = 0;
    for (let i = 0; i < 1000; i++)
      deaths += playback.tick(0.01).impacts.flatMap((event) => event.deaths).length;
    expect(deaths).toBe(1);
    expect(playback.getResultSnapshot()).toBe(true);
  });

  it('keeps Calamity contacts tied to the thresholds that actually executed', () => {
    const state = fight();
    const player = state.playerState,
      target = state.enemyState;
    if (!player || !target) throw new Error('Missing combatants');
    const surge = calamityShard.buffs?.[0].buff;
    if (!surge) throw new Error('Missing surge');
    const shard: CombatArtefact = { ...calamityShard, animations: [] };
    const hits: number[] = [];
    for (const stacks of [1, 20]) {
      mutateCombatEntity(player, (entity) => {
        entity.buffs = [{ ...surge, stacks }];
      });
      player.vfxCues = [];
      mutateCombatEntity(target, (entity) => {
        entity.stats.hp = 1e12;
        entity.stats.maxhp = 1e12;
      });
      executeArtefactTechnique(shard.techniques[0], shard, player, target, state);
      const release = player.vfxCues[0];
      expect(release).toBeDefined();
      const selection = selectTechniqueVfx(release).find((s) => !s.support && !s.self);
      expect(selection?.definition.name).toBe('calamity-fracture');
      hits.push(selection?.choreography.contacts?.length ?? 0);
    }
    expect(hits).toEqual([1, 2]);
  });
  it('snapshots visual counters without keeping references to the live buff', () => {
    const state = fight();
    const player = state.playerState;
    if (!player) throw new Error('Missing player');
    const meteor: Buff = {
      name: 'Counter preview',
      icon: '',
      stats: undefined,
      stacks: 1,
      canStack: false,
      vfxState: meteorMassState,
      internalState: { mass: 2 },
    };
    player.buffs = [meteor];
    const playback = new CombatPresentation(state);
    const first = playback.tick(0).scene.actors.find((a) => a.id === 'player')?.buffs[0];
    expect(first?.internalState?.mass).toBe(2);
    meteor.internalState = { mass: 8 };
    expect(first?.internalState?.mass).toBe(2);
    playback.capture(state);
    expect(playback.getSnapshot()).toBe(true);
    for (let i = 0; i < 100; i++) playback.tick(0.01);
    expect(
      playback.tick(0).scene.actors.find((a) => a.id === 'player')?.buffs[0].internalState?.mass,
    ).toBe(8);
  });
  it('reuses an idle frame and wakes immediately when a new combat snapshot arrives', () => {
    const state = fight();
    const playback = new CombatPresentation(state);
    const idle = playback.tick(0.01);
    for (let i = 0; i < 100; i++) expect(playback.tick(0.01)).toBe(idle);
    release(state);
    playback.capture(state);
    const active = nextStartedFrame(playback);
    expect(active).not.toBe(idle);
    expect(active.started.some((event) => event.source === 'player')).toBe(true);
  });

  it('keeps release offsets on real time while a settled view is asleep', () => {
    const state = fight();
    const playback = new CombatPresentation(state);
    let now = 10;
    playback.setWallClockSource(() => now);
    now += 100;
    release(state);
    playback.capture(state);
    let started: ArenaEvent | undefined;
    for (let i = 0; i < 30 && !started; i++) {
      now += 0.01;
      started = playback.tick(0.01).started.find((event) => event.source === 'player');
    }
    expect(started).toBeDefined();
    expect(started?.notBefore).toBeGreaterThanOrEqual(100);
    expect(started?.notBefore).toBeLessThan(100.21);
    playback.setWallClockSource();
  });

  it('does not retain one-shot events when the final attack settles', () => {
    const state = fight();
    const playback = new CombatPresentation(state);
    release(state);
    playback.capture(state);
    const completed: ArenaEvent[] = [];
    for (let i = 0; i < 400; i++) completed.push(...playback.tick(0.01).completed);
    expect(completed).toHaveLength(1);
    const idle = playback.tick(0.01);
    expect(idle.started).toHaveLength(0);
    expect(idle.impacts).toHaveLength(0);
    expect(idle.completed).toHaveLength(0);
    expect(playback.tick(0.01)).toBe(idle);
  });
  for (const kind of ['barrier', 'temphp'] satisfies ('barrier' | 'temphp')[]) {
    it(`captures ${kind} changes without requiring health damage or an attack`, () => {
      const state = fight();
      const player = state.playerState;
      if (!player) throw new Error('Missing player');
      player.stats[kind] = 0;
      const playback = new CombatPresentation(state);
      const hp = player.stats.hp;
      player.stats[kind] = 75;
      playback.capture(state);
      for (let i = 0; i < 100; i++) playback.tick(0.02);
      const shown = playback.tick(0).scene.actors.find((actor) => actor.id === 'player');
      expect(shown?.[kind]).toBe(75);
      expect(shown?.hp).toBe(hp);
    });

    it(`shatters ${kind} once at the depleting release's contact`, () => {
      const state = fight();
      const player = state.playerState;
      if (!player) throw new Error('Missing player');
      player.stats[kind] = 90;
      const playback = new CombatPresentation(state);
      player.stats[kind] = 0;
      release(state, 'enemyState');
      playback.capture(state);
      const impacts: ArenaEvent[] = [];
      for (let i = 0; i < 200; i++) impacts.push(...playback.tick(0.01).impacts);
      const breaks = impacts.flatMap((event) => event.brokenDefenses ?? []);
      expect(breaks).toHaveLength(1);
      expect(breaks[0].kind).toBe(kind);
      expect(breaks[0].actor.id).toBe('player');
      expect(breaks[0].actor[kind]).toBe(90);
      expect(impacts.find((event) => event.brokenDefenses?.length)?.contact).toBeGreaterThan(0);
      expect(playback.tick(0).scene.actors.find((actor) => actor.id === 'player')?.[kind]).toBe(0);
    });
  }

  it('preserves both defense breaks when one hit depletes them together', () => {
    const state = fight();
    const player = state.playerState;
    if (!player) throw new Error('Missing player');
    player.stats.barrier = 100;
    player.stats.temphp = 100;
    const playback = new CombatPresentation(state);
    player.stats.barrier = 0;
    player.stats.temphp = 0;
    release(state, 'enemyState');
    playback.capture(state);
    const impacts: ArenaEvent[] = [];
    for (let i = 0; i < 200; i++) impacts.push(...playback.tick(0.01).impacts);
    const broken = impacts.find((event) => event.brokenDefenses?.length === 2);
    expect(broken?.brokenDefenses?.map((entry) => entry.kind).sort()).toEqual([
      'barrier',
      'temphp',
    ]);
    expect(broken?.important).toBe(true);
  });

  it('lets every horde attacker appear before an unbounded protected backlog drains', () => {
    const state = fight(7);
    const player = state.playerState,
      target = state.enemyState;
    if (!player || !target) throw new Error('Missing actors');
    const playback = new CombatPresentation(state);
    const seen = new Map<string, number>();
    for (let frameIndex = 0; frameIndex < 1800; frameIndex++) {
      if (frameIndex % 4 === 0) {
        target.vfxCues = Array.from({ length: 4 }, (_, index) => ({
          ...cue(),
          emitter: {
            kind: 'buff',
            name: `Ally ${index + 1}: Arena test`,
            avatar: true,
          },
        }));
        player.vfxCues = [
          {
            attack: true,
            technique: {
              ...tribulationBolt,
              effects: tribulationBolt.effects.slice(0, 1),
            },
          },
        ];
        playback.capture(state);
      }
      const frame = playback.tick(1 / 60);
      for (const event of frame.started)
        if (event.source.startsWith('enemy:'))
          seen.set(event.source, (seen.get(event.source) ?? 0) + 1);
    }
    // Fifteen protected casts per second exceed the 3x presentation capacity.
    // Each routine attacker must still appear once instead of being pushed back forever.
    for (const id of ['enemy:1', 'enemy:2', 'enemy:3', 'enemy:4'])
      expect(seen.get(id), id).toBeGreaterThanOrEqual(1);
    expect(playback.getSnapshot()).toBe(true);
  });
  it('retains branch and object metadata from before a formation is consumed', () => {
    const state = fight();
    const player = state.playerState;
    if (!player) throw new Error('Missing player');
    player.buffs = [
      {
        ...buff({ position: 'formation', image: 'glyph.png' }),
        name: 'Glyph',
        buffType: 'Formation',
        noneType: 'Scholar',
        flag: 'Glyph Stock',
        uniqueId: 'glyph-a',
      },
    ];
    const playback = new CombatPresentation(state);
    player.buffs = [];
    release(state);
    playback.capture(state);
    expect(nextStartedFrame(playback).started[0].originBuffs?.[0]).toMatchObject({
      name: 'Glyph',
      buffType: 'Formation',
      noneType: 'Scholar',
      flag: 'Glyph Stock',
      uniqueId: 'glyph-a',
      stacks: 4,
    });
  });
  it('does not starve the last horde attacker behind featured player actions', () => {
    const state = fight(7);
    const player = state.playerState,
      target = state.enemyState;
    if (!player || !target) throw new Error('Missing actors');
    const playback = new CombatPresentation(state);
    for (let i = 0; i < 100; i++) {
      target.vfxCues = Array.from({ length: 4 }, (_, index) => ({
        ...cue(),
        emitter: {
          kind: 'buff',
          name: `Ally ${index + 1}: Arena test`,
          avatar: true,
        },
      }));
      player.vfxCues = [
        {
          ...cue(),
          technique: { ...cue().technique, vfxPriority: 'featured' },
        },
      ];
      playback.capture(state);
    }
    const seen = new Set<string>();
    for (let i = 0; i < 3000; i++) {
      const frame = playback.tick(0.01);
      for (const event of frame.started)
        if (event.attack && event.source.startsWith('enemy:')) seen.add(event.source);
      if (!frame.pending) break;
    }
    expect(seen).toEqual(new Set(['enemy:1', 'enemy:2', 'enemy:3', 'enemy:4']));
  });
  it('gives actually invoked inscription outputs their featured sequence at their own formation nodes', () => {
    const state = fight();
    const player = state.playerState,
      target = state.enemyState;
    if (!player || !target) throw new Error('Missing actors');
    player.buffs = [{ ...strikeInscription, stacks: 2 }];
    target.stats.hp = target.stats.maxhp = 1000000;
    const playback = new CombatPresentation(state);
    executeTechnique(
      invokeInscriptions,
      player,
      target,
      { techniques: [invokeInscriptions], used: [], doneUltimate: false },
      state,
      'combat',
    );
    playback.capture(state);
    const released: ArenaEvent[] = [];
    for (let i = 0; i < 500; i++) {
      const frame = playback.tick(0.01);
      released.push(...frame.started);
      if (!frame.pending) break;
    }
    const inscription = released.find(
      (event) => event.cue?.emitter?.name === strikeInscription.name,
    );
    expect(inscription?.priority).toBe(1);
    expect(inscription?.selections[0]?.definition.name).toBe('invocation');
    expect(inscription?.emitterBuff?.combatImage?.position).toBe('formation');
  });
  it('preserves every protected cast and a representative featured choice under routine overload', () => {
    const state = fight();
    const player = state.playerState;
    if (!player) throw new Error('Missing player');
    const playback = new CombatPresentation(state);
    const featured = {
      ...cue().technique,
      name: 'Featured payoff',
      vfxPriority: 'featured',
    } satisfies CombatVfxCue['technique'];
    const protectedCue: CombatVfxCue = {
      attack: true,
      technique: {
        ...tribulationBolt,
        effects: tribulationBolt.effects.slice(0, 1),
      },
    };
    for (let i = 0; i < 180; i++) {
      player.vfxCues = [
        i % 30 === 0 ? protectedCue : i % 23 === 0 ? { attack: true, technique: featured } : cue(),
      ];
      playback.capture(state);
    }
    let protectedCount = 0,
      featuredCount = 0,
      compressed = 0;
    for (let i = 0; i < 4000; i++) {
      const frame = playback.tick(0.01, 100);
      expect(frame.rate).toBeLessThanOrEqual(3);
      for (const layer of frame.layers) expect(layer.rate).toBeLessThanOrEqual(3);
      protectedCount += frame.started.filter((event) => event.priority === 0).length;
      featuredCount += frame.started.filter(
        (event) => event.cue?.technique.name === featured.name,
      ).length;
      compressed = frame.compressed;
      if (!frame.pending) break;
    }
    expect(protectedCount).toBe(6);
    expect(featuredCount).toBeGreaterThanOrEqual(1);
    expect(compressed).toBeGreaterThan(100);
    expect(playback.getSnapshot()).toBe(false);
  });

  it('captures only real Tribulation contacts and kills on its actual lethal strike', () => {
    const run = (stacks: number, hp: number) => {
      const state = fight();
      const player = state.playerState,
        target = state.enemyState;
      if (!player || !target) throw new Error('Missing actors');
      player.buffs = [{ ...thunderAspect, stacks }];
      player.stats.power = 100;
      player.stats.critchance = 0;
      player.stats.qiDroplets = 10;
      target.stats.hp = target.stats.maxhp = hp;
      target.stats.dr = 0;
      const playback = new CombatPresentation(state);
      executeTechnique(
        tribulationBolt,
        player,
        target,
        { techniques: [tribulationBolt], used: [], doneUltimate: false },
        state,
        'combat',
      );
      const captured = player.vfxCues?.find((cue) => cue.technique.name === tribulationBolt.name);
      if (!captured) throw new Error('Missing executed Tribulation');
      const selection = selectTechniqueVfx(captured)[0];
      playback.capture(state);
      let strikes = 0,
        deaths = 0;
      for (let i = 0; i < 1000; i++) {
        const frame = playback.tick(0.01);
        for (const event of frame.impacts.filter(
          (event) => event.cue?.technique.name === tribulationBolt.name,
        )) {
          strikes++;
          if (event.deaths.length) {
            deaths++;
            expect(event.contact).toBeCloseTo((selection.choreography.lethalContact ?? 0) * 0.6);
            expect(event.contactOnly).not.toBe(true);
          }
        }
        if (!frame.pending) break;
      }
      return {
        contacts: selection.choreography.contacts?.length,
        strikes,
        deaths,
        hp: target.stats.hp,
      };
    };
    expect(run(0, 100000).contacts).toBe(1);
    expect(run(90, 100000)).toMatchObject({
      contacts: 10,
      strikes: 10,
      deaths: 0,
    });
    const killed = run(90, 400);
    expect(killed.hp).toBeLessThanOrEqual(0);
    expect(killed.contacts).toBeLessThan(10);
    expect(killed.strikes).toBe(killed.contacts);
    expect(killed.deaths).toBe(1);
  });

  it('captures a consumed mirror on its real host action and keeps Serrated independent of avatar movement', () => {
    const state = fight();
    const player = state.playerState,
      target = state.enemyState;
    if (!player || !target) throw new Error('Missing actors');
    player.buffs = [{ ...mirrored, stacks: 1 }];
    executeTechnique(
      cue().technique,
      player,
      target,
      { techniques: [], used: [], doneUltimate: false },
      state,
      'combat',
    );
    expect(
      player.vfxCues?.find((entry) => entry.technique.name === 'Arena hit')?.modifiers,
    ).toEqual([{ kind: 'echo' }]);
    player.vfxCues = [];
    player.buffs = [{ ...serratedBlossom }, { ...razorBlossom, stacks: 5 }];
    const playback = new CombatPresentation(state),
      motion = new ArenaMotion();
    motion.update(playback.tick(0), 0, false);
    if (!serratedBlossom.beforeTechniqueEffects) throw new Error('Missing proc');
    executeBuff(serratedBlossom.beforeTechniqueEffects, player.buffs[0], player, target, state, []);
    playback.capture(state);
    const event = nextStartedFrame(playback).started[0];
    expect(event.cue?.emitter).toMatchObject({
      kind: 'buff',
      name: 'Serrated Blossom',
      avatar: false,
    });
    expect(event.selections.some((selection) => !selection.support)).toBe(true);
    expect(event.priority).toBe(2);
    for (let i = 0; i < 200; i++) motion.update(playback.tick(0.01), 0.01, false);
    expect(motion.bodies.get('player')?.pose).toBe('idle');
    expect(motion.bodies.get('player')?.clip?.kind).not.toBe('dash');
  });
  it('plays a native Razor Blossom attack from every visible blossom on either side', () => {
    for (const side of ['playerState', 'enemyState'] satisfies ('playerState' | 'enemyState')[]) {
      const state = fight();
      const source = state[side],
        target = side === 'playerState' ? state.enemyState : state.playerState;
      if (!source || !target || !razorBlossom.afterTechniqueEffects)
        throw new Error('Missing Razor attack');
      const razor: Buff = {
        ...razorBlossom,
        stacks: 16,
        combatImage: razorBlossom.combatImage ? { ...razorBlossom.combatImage } : undefined,
      };
      source.buffs = [razor];
      const playback = new CombatPresentation(state),
        scatter = new ArenaScatter();
      executeBuff(razorBlossom.afterTechniqueEffects, razor, source, target, state, []);
      expect(source.vfxCues?.some((cue) => cue.attack && cue.emitter?.name === razor.name)).toBe(
        true,
      );
      playback.capture(state);
      const fired = new Set<number>();
      for (let i = 0; i < 800; i++) {
        const frame = playback.tick(0.01);
        for (const layer of frame.layers) {
          if (layer.event.cue?.emitter?.name !== razor.name) continue;
          expect(layer.event.emitterBuff?.stacks).toBe(16);
          expect(layer.event.emitterBuff?.combatImage?.position).toBe('scatter');
          const selection = layer.event.selections.find((selection) => !selection.support);
          if (!selection) throw new Error('Missing Razor projectile');
          expect(selection.definition.name).toBe('razor');
          const sprites = scatter.sample(razor.name, 16, frame.clock, 155, {
            x: 500,
            y: 550,
          });
          const material = selection.choreography.material;
          if (!material) throw new Error('Missing Razor petal');
          const movement = projectileMovement(material);
          expect(movement.tumble ?? 0).toBe(0);
          expect(projectileSize(movement, selection.strength) * 1.55).toBeGreaterThan(
            Math.max(...sprites.map((sprite) => sprite.size)) * 0.75,
          );
          for (const [index, sprite] of sprites.entries()) {
            const progress = projectileProgress(
              selection.choreography,
              0,
              1,
              (layer.elapsed - sprite.delay) / 0.6,
            );
            if (progress >= 0 && progress < 1) fired.add(index);
          }
        }
        if (!frame.pending) break;
      }
      expect(fired.size).toBe(16);
    }
  });

  it('keeps every registered support animation brief and under a third of normal unit height', () => {
    for (const definition of Object.values(combatVfx)) {
      if (!definition.support.length) continue;
      const state = fight();
      if (!state.playerState) throw new Error('Missing player');
      const playback = new CombatPresentation(state);
      const cue: CombatVfxCue = {
        attack: false,
        technique: {
          name: definition.name,
          type: 'none',
          icon: '',
          vfx: [definition],
          effects: [{ kind: 'barrier', amount: { value: 1, stat: 'power' } }],
        },
      };
      const raw = selectTechniqueVfx(cue)[0],
        originalSize = raw.choreography.size;
      state.playerState.vfxCues = [cue];
      playback.capture(state);
      const event = nextStartedFrame(playback).started[0];
      expect(event.selections.length, definition.name).toBeGreaterThan(0);
      for (const selection of event.selections) {
        const paintedHeight =
          selection.choreography.size * 1.35 * (selection.action.impact.visualScale ?? 1);
        expect(paintedHeight / 100, definition.name).toBeLessThan(0.3);
        expect(selection.choreography.duration * 0.6, definition.name).toBeLessThan(0.2);
      }
      expect(raw.choreography.size, definition.name).toBe(originalSize);
    }
  });

  it('plays one compact celestial support pulse when Sun and Moon share the same release', () => {
    const state = fight();
    if (!state.playerState) throw new Error('Missing player');
    const playback = new CombatPresentation(state);
    state.playerState.vfxCues = [
      {
        attack: false,
        technique: {
          name: 'Sun and Moon support',
          type: 'celestial',
          icon: '',
          vfx: [sunVfx, moonVfx],
          effects: [{ kind: 'barrier', amount: { value: 0.3, stat: 'power' } }],
        },
      },
    ];
    const raw = selectTechniqueVfx(state.playerState.vfxCues[0]);
    expect(raw).toHaveLength(2);
    playback.capture(state);
    const event = nextStartedFrame(playback).started[0];
    expect(event.selections).toHaveLength(1);
    const pulse = event.selections[0];
    expect(pulse.support).toBe(true);
    expect(pulse.share).toBe(1);
    // The support sprite paints at 1.35 times its size above the unit's torso.
    expect((pulse.choreography.size * 1.35) / 100).toBeLessThan(0.6);
    expect(pulse.choreography.duration * 0.6).toBeLessThan(0.2);
    expect(raw).toHaveLength(2);
  });

  it('keeps celestial player, Guardian Star and sphere attacks when later support releases flood each source', () => {
    const state = fight();
    const player = state.playerState,
      target = state.enemyState;
    if (!player || !target) throw new Error('Missing combatants');
    const summon = guardianStar.effects.find((effect) => effect.kind === 'buffSelf');
    if (summon?.kind !== 'buffSelf') throw new Error('Missing Guardian Star');
    const star: Buff = { ...summon.buff };
    if (!star.beforeTechniqueEffects) throw new Error('Missing star effects');
    const sphere: CombatArtefact = { ...dualitySphere, animations: [] };
    player.buffs = [{ ...sunlight }, star];
    player.artefacts = [sphere];
    player.stance = {
      name: 'Celestial',
      techniques: [guardianStar, searingLance],
    };
    const playback = new CombatPresentation(state);
    executeArtefactTechnique(sphere.techniques[0], sphere, player, target, state);
    playback.capture(state);
    executeTechnique(
      searingLance,
      player,
      target,
      { techniques: [searingLance], used: [], doneUltimate: false },
      state,
      'combat',
    );
    playback.capture(state);
    player.buffs = [{ ...moonlight }, star];
    for (let i = 0; i < 40; i++) {
      executeBuff(star.beforeTechniqueEffects, star, player, target, state, []);
      executeArtefactTechnique(sphere.techniques[0], sphere, player, target, state);
      (player.vfxCues ??= []).push({
        attack: false,
        technique: {
          name: 'Sash restoration',
          type: 'none',
          icon: '',
          effects: [{ kind: 'barrier', amount: { value: 1, stat: 'power' } }],
        },
      });
      playback.capture(state);
    }
    const attacks = new Set<string>();
    for (let i = 0; i < 1500; i++) {
      const frame = playback.tick(0.01);
      for (const event of frame.started) {
        if (!event.cue || !event.selections.some((selection) => !selection.support)) continue;
        attacks.add(event.cue.technique.name);
        expect(event.target).toBe('enemy:0');
        expect(event.selections.some((selection) => selection.definition.name === 'sun')).toBe(
          true,
        );
        expect(
          event.selections
            .filter((selection) => !selection.support)
            .every((selection) => selection.choreography.delivery === 'beam'),
        ).toBe(true);
        if (event.cue.emitter?.kind === 'buff')
          expect(event.emitterBuff?.combatImage?.position).toBe('arc');
        if (event.cue.emitter?.kind === 'artefact')
          expect(event.source).toBe('player:artefact:Duality Sphere');
      }
      if (!frame.pending) break;
    }
    expect(attacks).toEqual(new Set(['Searing Lance', 'Guardian Star', 'Duality Sphere']));
  });

  it('uses authored monster attack schools for synthetic horde releases instead of Qi beams', () => {
    const state = fight(2);
    if (!state.enemyState) throw new Error('Missing enemy');
    state.enemies = [shashe, shashe];
    const synthetic: CombatVfxCue = {
      attack: true,
      emitter: { kind: 'buff', name: 'Ally 1: Shashe', avatar: true },
      technique: { ...cue().technique, type: 'none', noneType: 'Qi' },
    };
    state.enemyState.vfxCues = [synthetic];
    const release = collectArenaReleases(state, captureArenaScene(state, 2))[0];
    if (!release.cue) throw new Error('Missing horde cue');
    expect(release.source).toBe('enemy:1');
    const selections = selectTechniqueVfx(release.cue);
    expect(selections.map((selection) => selection.definition.name)).toEqual(['native']);
    expect(selections.every((selection) => selection.choreography.delivery !== 'beam')).toBe(true);
    expect(synthetic.technique.noneType).toBe('Qi');
    state.enemies[1] = {
      ...shashe,
      stances: [{ name: 'Cloud', techniques: [{ ...cue().technique, type: 'cloud' }] }],
    };
    state.enemyState.vfxCues = [synthetic];
    const cloud = collectArenaReleases(state, captureArenaScene(state, 2))[0];
    if (!cloud.cue) throw new Error('Missing cloud cue');
    expect(selectTechniqueVfx(cloud.cue).map((selection) => selection.definition.name)).toEqual([
      'cloud',
    ]);
  });

  it('keeps ordinary snake impacts below body height without reading absolute horde damage as visual power', () => {
    const state = fight(2);
    if (!state.enemyState) throw new Error('Missing enemy');
    state.enemies = [shashe, shashe];
    const playback = new CombatPresentation(state);
    const ally: CombatVfxCue = {
      attack: true,
      emitter: { kind: 'buff', name: 'Ally 1: Shashe', avatar: true },
      technique: {
        ...cue().technique,
        effects: [{ kind: 'damage', amount: { value: 100000, stat: undefined } }],
      },
    };
    state.enemyState.vfxCues = [{ attack: true, technique: shashe.stances[0].techniques[1] }, ally];
    playback.capture(state);
    const sources = new Set<string>();
    for (let i = 0; i < 500; i++) {
      const frame = playback.tick(0.01);
      for (const event of frame.started) {
        if (!event.cue) throw new Error('Missing attack cue');
        sources.add(event.source);
        const actor = event.scene.actors.find((actor) => actor.id === event.source);
        if (!actor) throw new Error('Missing attacker');
        const size = combatActorSize(actor, 1),
          scale = Math.max(100, size) / 100;
        const raw = selectTechniqueVfx(event.cue)[0];
        for (const selection of event.selections) {
          expect(selection.definition.name).toBe('native');
          expect(
            Math.max(selection.choreography.size, selection.choreography.impactSize ?? 0) * scale,
          ).toBeLessThan(size * 0.6);
          expect(selection.choreography.duration).toBe(raw.choreography.duration);
        }
        if (event.source === 'enemy:1') expect(raw.strength).toBeLessThan(0.5);
      }
      if (!frame.pending) break;
    }
    expect(sources).toEqual(new Set(['enemy:0', 'enemy:1']));
    expect(ally.technique.effects).toEqual([
      { kind: 'damage', amount: { value: 100000, stat: undefined } },
    ]);
  });

  it('retains a native buff attack when repeated avatar actions overflow the instant backlog', () => {
    const state = fight();
    if (!state.playerState || !state.enemyState) throw new Error('Missing combatants');
    const summon = forgeDancingSword.effects.find(
      (effect) => effect.kind === 'buffSelf' && effect.buff.name === 'Dancing Sword',
    );
    if (summon?.kind !== 'buffSelf') throw new Error('Missing Dancing Sword');
    const sword: Buff = {
      ...summon.buff,
      combatImage: summon.buff.combatImage ? { ...summon.buff.combatImage } : undefined,
    };
    if (!sword.beforeTechniqueEffects) throw new Error('Missing sword attack');
    state.playerState.buffs = [{ ...metalShard, stacks: 100 }, sword];
    const playback = new CombatPresentation(state);
    executeBuff(
      sword.beforeTechniqueEffects,
      sword,
      state.playerState,
      state.enemyState,
      state,
      [],
    );
    expect(
      state.playerState.vfxCues?.some((cue) => cue.emitter?.name === sword.name && cue.attack),
    ).toBe(true);
    playback.capture(state);
    for (let i = 0; i < 150; i++) {
      release(state, i % 2 ? 'playerState' : 'enemyState');
      playback.capture(state);
    }
    let fired = false;
    for (let i = 0; i < 1000; i++) {
      const frame = playback.tick(0.01);
      for (const event of frame.started) {
        if (event.cue?.emitter?.name !== sword.name) continue;
        fired = true;
        expect(event.emitterBuff?.combatImage?.position).toBe('arc');
        expect(event.selections.some((selection) => !selection.support)).toBe(true);
        expect(event.target).toBe('enemy:0');
      }
      if (!frame.pending) break;
    }
    expect(fired).toBe(true);
  });

  it('does not permanently starve later buff emitters when every round exceeds the backlog budget', () => {
    const state = fight();
    if (!state.playerState) throw new Error('Missing player');
    state.playerState.buffs = Array.from({ length: 14 }, (_, i) => ({
      ...buff({ position: 'arc', image: 'sword.png' }),
      name: `Sword ${i}`,
    }));
    const playback = new CombatPresentation(state),
      seen = new Set<string>();
    for (let round = 0; round < 5; round++) {
      for (const buff of state.playerState.buffs) {
        state.playerState.vfxCues = [
          {
            ...cue(),
            emitter: { kind: 'buff', name: buff.name, avatar: false },
          },
        ];
        playback.capture(state);
      }
      for (let i = 0; i < 1000; i++) {
        const frame = playback.tick(0.01);
        for (const event of frame.started) if (event.cue?.emitter) seen.add(event.cue.emitter.name);
        if (!frame.pending) break;
      }
    }
    expect(seen).toEqual(new Set(state.playerState.buffs.map((buff) => buff.name)));
  });

  it('enlarges battlefield releases without changing their contact timing or cached source art', () => {
    const state = fight(),
      playback = new CombatPresentation(state);
    const effect = cue();
    const original = selectTechniqueVfx(effect)[0];
    const dimensions = { ...original.choreography };
    if (!state.playerState) throw new Error('Missing player');
    state.playerState.vfxCues = [effect];
    playback.capture(state);
    const event = nextStartedFrame(playback).started[0];
    const release = event.selections[0];
    expect(release.choreography.size).toBeGreaterThanOrEqual(dimensions.size * 1.6);
    expect(release.choreography.width).toBeGreaterThanOrEqual(dimensions.width * 1.6);
    expect(event.contact).toBeCloseTo((dimensions.charge + dimensions.travel) * 0.6);
    expect(release.choreography.duration).toBe(dimensions.duration);
    expect(original.choreography).toEqual(dimensions);
  });

  it('uses backlog alone to accelerate the clock even when a caller requests another speed multiplier', () => {
    const state = fight();
    const normal = new CombatPresentation(state),
      fast = new CombatPresentation(state);
    for (let i = 0; i < 3; i++) {
      release(state);
      normal.capture(state);
      release(state);
      fast.capture(state);
    }
    for (let i = 0; i < 600; i++) {
      const a = normal.tick(1 / 60, 1),
        b = fast.tick(1 / 60, 100);
      expect(b.clock).toBeCloseTo(a.clock);
      expect(b.rate).toBeCloseTo(a.rate);
      if (!a.pending) break;
    }
  });

  it('caps visual progress and spaces each fighter independently under an instant backlog', () => {
    const state = fight(),
      playback = new CombatPresentation(state);
    for (let i = 0; i < 200; i++) {
      release(state, i % 2 ? 'playerState' : 'enemyState');
      playback.capture(state);
    }
    const starts = new Map<number, number>(),
      ages = new Map<number, number>();
    let clock = 0,
      impacts = 0;
    const lastStarts = new Map<string, number>();
    const dt = 1 / 60;
    for (let i = 0; i < 1200; i++) {
      const time = (i + 1) * dt,
        frame = playback.tick(dt, 100);
      expect(frame.clock - clock).toBeLessThanOrEqual(ARENA_MAX_RATE * dt + 1e-9);
      clock = frame.clock;
      for (const event of frame.started) {
        expect(time - (lastStarts.get(event.source) ?? -Infinity)).toBeGreaterThanOrEqual(
          ARENA_MIN_RELEASE_GAP - 1e-9,
        );
        lastStarts.set(event.source, time);
        starts.set(event.id, time);
      }
      for (const layer of frame.layers) {
        expect(layer.rate).toBeLessThanOrEqual(ARENA_MAX_RATE);
        const previous = ages.get(layer.event.id);
        if (previous !== undefined)
          expect(layer.elapsed - previous).toBeLessThanOrEqual(ARENA_MAX_RATE * dt + 1e-9);
        ages.set(layer.event.id, layer.elapsed);
      }
      for (const event of frame.impacts) {
        expect(time - (starts.get(event.id) ?? time)).toBeGreaterThanOrEqual(0.14 - dt - 1e-9);
        impacts++;
      }
      if (!frame.pending) break;
    }
    expect(impacts).toBeGreaterThan(1);
    expect(playback.getSnapshot()).toBe(false);
  });
  it('warms queued art without freezing the ambient clock or playing an unloaded hit', () => {
    const state = fight();
    const playback = new CombatPresentation(state);
    release(state);
    playback.capture(state);
    release(state, 'enemyState');
    playback.capture(state);
    const warmed = new Set<number>();
    for (let i = 0; i < 30; i++) {
      const frame = playback.tick(0.02, 1, (event) => {
        warmed.add(event.id);
        return false;
      });
      expect(frame.started).toHaveLength(0);
      expect(frame.impacts).toHaveLength(0);
      expect(frame.clock).toBeGreaterThan(0);
    }
    expect(warmed.size).toBe(2);
    expect(playback.tick(0.02, 1, () => true).started).toHaveLength(2);
  });

  it('lets a ready actor release while an earlier actor is still loading', () => {
    const state = fight();
    const playback = new CombatPresentation(state);
    release(state, 'enemyState');
    playback.capture(state);
    release(state);
    playback.capture(state);
    const frame = nextStartedFrame(playback, (event) => event.source === 'player');
    expect(frame.started.map((event) => event.source)).toEqual(['player']);
    expect(frame.layers.some((layer) => layer.event.source === 'enemy:0')).toBe(false);
    expect(frame.clock).toBeGreaterThan(0);
  });

  it('does not let spent effects fill all playback slots and stall the living', () => {
    const state = fight();
    const playback = new CombatPresentation(state);
    for (let i = 0; i < 8; i++) {
      release(state, i % 2 ? 'enemyState' : 'playerState');
      playback.capture(state);
    }
    let stalled = 0,
      maximumStall = 0;
    for (let i = 0; i < 600; i++) {
      const frame = playback.tick(0.01);
      if (
        frame.pending > frame.layers.length &&
        frame.layers.length &&
        frame.layers.every((layer) => layer.impacted)
      )
        stalled++;
      else stalled = 0;
      maximumStall = Math.max(maximumStall, stalled);
      if (!frame.pending) break;
    }
    expect(maximumStall * 0.01).toBeLessThanOrEqual(ARENA_MIN_RELEASE_GAP + 0.01);
  });

  it('waits for every release in a captured step before committing that step’s damage', () => {
    const state = fight();
    if (!state.playerState || !state.enemyState) throw new Error('Missing actors');
    const playback = new CombatPresentation(state);
    state.playerState.vfxCues = [{ ...cue(), technique: { ...cue().technique, type: 'weapon' } }];
    state.enemyState.vfxCues = [cue()];
    state.enemyState.stats.hp--;
    playback.capture(state);
    const impacts = new Set<number>();
    for (let i = 0; i < 600; i++) {
      const frame = playback.tick(0.01);
      frame.impacts.forEach((event) => impacts.add(event.id));
      if (
        frame.scene.actors.find((actor) => actor.id === frame.scene.enemy)?.hp ===
        state.enemyState.stats.hp
      ) {
        expect(impacts.size).toBe(2);
        break;
      }
      if (!frame.pending) throw new Error('Scene never committed');
    }
    expect(impacts.size).toBe(2);
  });

  it('keeps artefacts small, near their owner and releasing their own native effects', () => {
    const state = fight();
    if (!state.playerState) throw new Error('Missing player');
    const artefact: CombatArtefact = {
      name: 'Test artefact',
      description: '',
      stacks: 1,
      icon: 'artefact.png',
      kind: 'artefact',
      rarity: 'mundane',
      realm: 'coreFormation',
      techniques: [],
      animations: ['attack'],
    };
    state.playerState.artefacts = [artefact];
    const playback = new CombatPresentation(state),
      motion = new ArenaMotion();
    const initial = playback.tick(0);
    motion.update(initial, 0, false);
    const id = 'player:artefact:Test artefact';
    const body = motion.bodies.get(id),
      owner = motion.bodies.get('player');
    if (!body || !owner) throw new Error('Missing artefact');
    expect(combatActorSize(body.actor, 1)).toBeLessThan(40);
    expect(
      Math.hypot(body.position.x - owner.position.x, body.position.y - owner.position.y),
    ).toBeLessThan(100);
    playback.capture(state);
    const frame = playback.tick(0.01);
    motion.update(frame, 0.01, false);
    expect(frame.started[0].source).toBe(id);
    expect(frame.started[0].selections.length).toBeGreaterThan(0);
    expect(body.clip).toBeUndefined();
    // A sudden owner movement changes its target without teleporting the artefact.
    owner.position.x += 200;
    motion.update(playback.tick(0.01), 0.01, false);
    expect(body.position.x).toBeLessThan(owner.position.x - 150);
  });

  it('lets artefacts trail while companions and guardians remain independent of owner movement', () => {
    const state = fight();
    if (!state.playerState) throw new Error('Missing player');
    state.playerState.artefacts = [{ ...dualitySphere, animations: [] }];
    state.playerState.buffs = [
      buff({ position: 'guardian', image: 'guardian.png' }),
      buff({ position: 'companion', image: 'companion.png' }),
    ];
    const playback = new CombatPresentation(state),
      motion = new ArenaMotion();
    motion.update(playback.tick(0), 0, false);
    const owner = motion.bodies.get('player');
    if (!owner) throw new Error('Missing owner');
    const followers = [...motion.bodies.values()].filter((body) => body.actor.owner === 'player');
    expect(new Set(followers.map((body) => body.actor.kind))).toEqual(
      new Set(['artefact', 'guardian', 'companion']),
    );
    const initial = followers.map((body) => ({ ...body.position }));
    owner.position.x += 150;
    owner.lift = 80;
    motion.update(playback.tick(0.05), 0.05, false);
    for (const [index, follower] of followers.entries()) {
      if (follower.actor.kind === 'artefact') {
        expect(follower.position.x).toBeGreaterThan(initial[index].x);
        expect(follower.position.x - initial[index].x).toBeLessThanOrEqual(13);
      } else expect(follower.position).toEqual(initial[index]);
      expect(follower.position.y).toBe(initial[index].y);
      expect(follower.lift).toBe(0);
    }
    owner.position.x -= 150;
    owner.lift = 0;
    for (let i = 0; i < 100; i++) motion.update(playback.tick(0.05), 0.05, false);
    for (const [index, follower] of followers.entries())
      expect(follower.position).toEqual(initial[index]);
  });

  it('turns fighters toward each other when they cross between attacks', () => {
    const playback = new CombatPresentation(fight());
    const motion = new ArenaMotion(41);
    const frame = playback.tick(0);
    motion.update(frame, 0, true);
    const enemy = motion.bodies.get('enemy:0');
    const player = motion.bodies.get('player');
    if (!enemy || !player) throw new Error('Missing fighters');
    for (const side of [1, -1]) {
      player.position.x = enemy.position.x + side * 100;
      motion.update(frame, 0, true);
      expect(enemy.facing).toBe(side);
      expect(player.facing).toBe(-side);
    }
  });

  it.each([cage1, cage2, cage3, yinyingPillarWall, sealedAzuriteBulwark, scorchedSconce])(
    'keeps $name fixed through arrival, attacks, impacts and death',
    (definition) => {
      const state = fight(2);
      state.enemies = [definition, definition];
      state.enemyState = createEnemyCombatEntity(definition, {});
      const playback = new CombatPresentation(state);
      const motion = new ArenaMotion(41);
      const initial = playback.tick(0);
      expect(
        initial.scene.actors
          .filter((actor) => actor.side === 'enemy')
          .every((actor) => actor.stationary),
      ).toBe(true);
      motion.update(initial, 0, false);
      const body = motion.bodies.get('enemy:0');
      if (!body) throw new Error('Missing stationary enemy');
      const position = { ...body.position };
      expect(motion.point(body)).toEqual(position);
      expect(body.arrival).toBeUndefined();
      release(state, 'enemyState');
      playback.capture(state);
      release(state);
      if (!state.playerState) throw new Error('Missing player');
      state.playerState.vfxCues = [{ attack: true, technique: tribulationBolt }];
      playback.capture(state);
      let attacks = 0;
      let hit = false;
      const advance = () => {
        for (let i = 0; i < 400; i++) {
          const frame = playback.tick(0.01);
          motion.update(frame, 0.01, false);
          attacks += frame.started.filter(
            (event) => event.source === 'enemy:0' && event.attack,
          ).length;
          hit ||= body.hit > 0;
          expect(body.position).toEqual(position);
          expect(motion.point(body)).toEqual(position);
          expect(body.clip).toBeUndefined();
          expect(body.recoil).toBeUndefined();
          expect(body.lift).toBe(0);
        }
      };
      advance();
      expect(attacks).toBeGreaterThan(0);
      expect(hit).toBe(true);
      state.enemyState.stats.hp = 0;
      release(state);
      playback.capture(state);
      advance();
      expect(body.death).toBeDefined();
    },
  );

  it('gives large attackers slower grounded movement and less knockback than ordinary units', () => {
    const run = (scale: number, enemyAttack: boolean) => {
      const state = fight();
      if (!state.enemyState) throw new Error('Missing enemy');
      state.enemyState.renderScale = scale;
      const playback = new CombatPresentation(state),
        motion = new ArenaMotion(41);
      motion.update(playback.tick(0), 0, false);
      release(state, enemyAttack ? 'enemyState' : 'playerState');
      if (!enemyAttack && state.playerState)
        state.playerState.vfxCues = [{ attack: true, technique: tribulationBolt }];
      playback.capture(state);
      let maxLift = 0,
        duration = 0,
        distance = 0;
      let measured = false;
      for (let i = 0; i < 200; i++) {
        const frame = playback.tick(0.01);
        motion.update(frame, 0.01, false);
        const body = motion.bodies.get('enemy:0');
        if (!body) throw new Error('Missing body');
        maxLift = Math.max(maxLift, body.lift);
        if (body.clip && !measured && (enemyAttack || body.clip.kind === 'knockback')) {
          measured = true;
          duration = body.clip.duration;
          distance = Math.hypot(
            body.clip.to.x - body.clip.from.x,
            body.clip.to.y - body.clip.from.y,
          );
          if (scale > 1 && enemyAttack) expect(body.clip.kind).toBe('advance');
        }
      }
      return { maxLift, duration, distance };
    };
    const heavy = run(2, true),
      light = run(1, true);
    expect(heavy.duration / heavy.distance).toBeGreaterThan((light.duration / light.distance) * 2);
    expect(run(2, true).maxLift).toBe(0);
    expect(run(2, false).distance).toBeLessThan(run(1, false).distance / 2);
  });

  it.each(['dodge', 'knockback'] as const)(
    'returns the fighter to its footing after a %s',
    (kind) => {
      const state = fight();
      if (!state.playerState || !state.enemyState) throw new Error('Missing fighters');
      const playback = new CombatPresentation(state);
      const motion = new ArenaMotion(41);
      const idle = playback.tick(0);
      motion.update(idle, 0, true);
      const player = motion.bodies.get('player');
      if (!player) throw new Error('Missing player body');
      if (kind === 'dodge') state.playerState.animations = ['Defensive'];
      else state.enemyState.vfxCues = [{ attack: true, technique: tribulationBolt }];
      playback.capture(state);
      motion.update(nextStartedFrame(playback), 0, false);
      for (let i = 0; i < 180 && player.clip?.kind !== kind; i++) {
        motion.update(playback.tick(1 / 60), 1 / 60, false);
      }
      const reaction = player.clip;
      if (reaction?.kind !== kind) throw new Error(`Missing ${kind} reaction`);
      // Once the exchanges stop, the reaction can finish without new footwork.
      let distance = 0;
      for (let i = 0; i < 180; i++) {
        motion.update(idle, 1 / 60, false);
        distance = Math.max(
          distance,
          Math.hypot(player.position.x - reaction.from.x, player.position.y - reaction.from.y),
        );
      }
      expect(distance).toBeGreaterThan(10);
      expect(player.position.x).toBeCloseTo(reaction.from.x);
      expect(player.position.y).toBeCloseTo(reaction.from.y);
      expect(player.clip).toBeUndefined();
    },
  );

  it('moves the fight toward the side losing more of its health across unequal attack rates', () => {
    function startFight() {
      const state = fight();
      const player = state.playerState;
      const opponent = state.enemyState;
      if (!player || !opponent) throw new Error('Missing fighters');
      player.stats.hp = player.stats.maxhp = 10000;
      opponent.stats.hp = opponent.stats.maxhp = 100;
      const playback = new CombatPresentation(state);
      const motion = new ArenaMotion(41);
      motion.update(playback.tick(0), 0, false);
      return (playerLoss: number, enemyLoss: number) => {
        for (let attack = 1; attack <= 25; attack++) {
          if (attack % 5 === 0) {
            release(state, 'playerState');
            opponent.stats.hp -= enemyLoss;
          } else {
            release(state, 'enemyState');
            player.stats.hp -= playerLoss;
          }
          playback.capture(state);
          for (let tick = 0; tick < 60; tick++) {
            motion.update(playback.tick(1 / 60), 1 / 60, false);
          }
        }
        const playerBody = motion.bodies.get('player');
        const enemyBody = motion.bodies.get('enemy:0');
        if (!playerBody || !enemyBody) throw new Error('Missing fighters after playback');
        return (playerBody.position.x + enemyBody.position.x) / 2;
      };
    }

    const stalemate = startFight();
    const earlyPlayerLead = startFight();
    const earlyEnemyLead = startFight();
    const neutralGround = stalemate(0, 0);
    // Four hits for 25 cost the player 1% in total. One hit for 12 costs the enemy 12%.
    expect(earlyPlayerLead(25, 12)).toBeGreaterThan(neutralGround);
    expect(earlyEnemyLead(300, 1)).toBeLessThan(neutralGround);
    // Both fights reach 35% HP on both sides, with opposite sides winning the recent exchanges.
    expect(earlyPlayerLead(300, 1)).toBeLessThan(earlyEnemyLead(25, 12));
  });

  it('keeps waiting reserves still and lands reinforcements clear of a promoted fighter', () => {
    const state = fight(9);
    const playback = new CombatPresentation(state),
      motion = new ArenaMotion();
    motion.update(playback.tick(0), 0, false);
    const before = new Map([...motion.bodies].map(([id, body]) => [id, { ...body.position }]));
    const active = [...motion.bodies.values()].filter(
      (body) => body.actor.kind === 'reserve' && !body.actor.waiting,
    );
    expect(
      Math.max(...active.map((body) => body.position.x)) -
        Math.min(...active.map((body) => body.position.x)),
    ).toBeGreaterThan(100);
    state.enemies.shift();
    state.enemyState = createEnemyCombatEntity(enemy, {});
    playback.capture(state);
    for (let i = 0; i < 250; i++) motion.update(playback.tick(0.01), 0.01, false);
    for (const id of ['enemy:6', 'enemy:7', 'enemy:8'])
      expect(motion.bodies.get(id)?.position).toEqual(before.get(id));
    const replacement = motion.bodies.get('enemy:5');
    expect(replacement?.formation).toBe(0);
    expect(replacement?.actor.waiting).toBe(false);
    const promoted = motion.bodies.get('enemy:1');
    if (!replacement || !promoted) throw new Error('Missing reinforcement');
    expect(
      Math.hypot(
        replacement.position.x - promoted.position.x,
        replacement.position.y - promoted.position.y,
      ),
    ).toBeGreaterThan(50);
    expect(motion.bodies.get('enemy:1')?.actor.kind).toBe('root');
  });

  it('preserves a horde fighter position and in-progress movement when it becomes current', () => {
    const state = fight(7);
    const playback = new CombatPresentation(state),
      motion = new ArenaMotion(7);
    motion.update(playback.tick(0), 0, false);
    const fighter = motion.bodies.get('enemy:1');
    if (!fighter) throw new Error('Missing horde fighter');
    fighter.position = { x: 1225, y: 610 };
    fighter.arrival = undefined;
    fighter.clip = {
      kind: 'advance',
      from: { ...fighter.position },
      to: { x: 1180, y: 590 },
      duration: 0.8,
      elapsed: 0,
      height: 0,
      fromLift: 0,
    };
    const clip = fighter.clip;
    state.enemies.shift();
    state.enemyState = createEnemyCombatEntity(enemy, {});
    playback.capture(state);
    let frame = playback.tick(0);
    for (let i = 0; i < 300 && frame.scene.enemy !== 'enemy:1'; i++) frame = playback.tick(0.01);
    expect(frame.scene.enemy).toBe('enemy:1');
    motion.update(frame, 0, false);
    expect(motion.bodies.get('enemy:1')).toBe(fighter);
    expect(fighter.actor.kind).toBe('root');
    expect(fighter.position).toEqual({ x: 1225, y: 610 });
    expect(fighter.clip).toBe(clip);
  });
  it('retains authored scales and pose inheritance when a horde reserve becomes the active enemy', () => {
    const state = fight(2);
    const giant: EnemyEntity = {
      ...enemy,
      imageScale: 2.5,
      ghostly: 'gray',
      offensiveImage: { image: 'giant-attack.png' },
    };
    state.enemies[1] = giant;
    const reserve = captureArenaScene(state, 2).actors.find((actor) => actor.kind === 'reserve');
    expect(reserve?.scale).toBe(2.5);
    expect(reserve?.ghostly).toBe('gray');
    expect(reserve?.portraits.offensive.scale).toBe(2.5);
    state.enemies.shift();
    state.enemyState = createEnemyCombatEntity(giant, {});
    const active = captureArenaScene(state, 2).actors.find((actor) => actor.id === 'enemy:1');
    expect(active?.scale).toBe(reserve?.scale);
    expect(active?.ghostly).toBe(reserve?.ghostly);
    expect(active?.portraits.offensive.scale).toBe(reserve?.portraits.offensive.scale);
    const playback = new CombatPresentation(state);
    state.enemyState.renderScale = 3;
    playback.capture(state);
    const frame = playback.tick(0.01);
    expect(frame.scene.actors.find((actor) => actor.id === frame.scene.enemy)?.scale).toBe(3);
  });
  it('restores an independent scatter anchor for native party buff cues without stealing the summoning technique', () => {
    const state = fight();
    if (!state.playerState) throw new Error('Missing player');
    state.playerState.buffs = [buff({ position: 'scatter', image: 'blossom.png' })];
    const nativeBuffCue = {
      ...cue(),
      technique: {
        ...cue().technique,
        name: 'scatter',
        vfxResources: ['scatter'],
      },
    };
    state.playerState.vfxCues = [nativeBuffCue];
    const scene = captureArenaScene(state, 1);
    expect(collectArenaReleases(state, scene)[0].cue?.emitter).toEqual({
      kind: 'buff',
      name: 'scatter',
      avatar: false,
    });
    state.playerState.vfxCues = [{ ...cue(), technique: { ...cue().technique, name: 'scatter' } }];
    expect(collectArenaReleases(state, scene)[0].cue?.emitter).toBeUndefined();
    expect(nativeBuffCue).not.toHaveProperty('emitter');
  });
  it('fires scatter attacks independently of the owner pose and footwork at instant speed', () => {
    const state = fight();
    if (!state.playerState) throw new Error('Missing player');
    state.playerState.buffs = [buff({ position: 'scatter', image: 'blossom.png' })];
    const playback = new CombatPresentation(state),
      motion = new ArenaMotion();
    motion.update(playback.tick(0), 0, false);
    for (let i = 0; i < 100; i++) {
      state.playerState.vfxCues = [
        { ...cue(), emitter: { kind: 'buff', name: 'scatter', avatar: false } },
      ];
      playback.capture(state);
    }
    let fired = 0,
      fast = 0;
    for (let i = 0; i < 600; i++) {
      const frame = playback.tick(1 / 60);
      motion.update(frame, 1 / 60, false);
      fast = Math.max(fast, frame.rate);
      fired += frame.started.length;
      expect(motion.bodies.get('player')?.clip?.kind).not.toBe('dash');
      expect(motion.bodies.get('player')?.clip?.kind).not.toBe('flight');
      expect(motion.bodies.get('player')?.pose).toBe('idle');
      for (const event of frame.started) {
        expect(event.emitterBuff?.combatImage?.position).toBe('scatter');
        expect(event.selections.length).toBeGreaterThan(0);
        expect(motion.aims.has(event.id)).toBe(true);
      }
      if (!frame.pending) break;
    }
    expect(fast).toBeGreaterThan(2);
    expect(fired).toBeGreaterThan(1);
  });

  it('keeps movement continuous through a compressed instant backlog', () => {
    const state = fight();
    const playback = new CombatPresentation(state),
      motion = new ArenaMotion();
    motion.update(playback.tick(0), 0, false);
    for (let i = 0; i < 150; i++) {
      release(state, i % 2 ? 'playerState' : 'enemyState');
      playback.capture(state);
    }
    const positions = new Map([...motion.bodies].map(([id, body]) => [id, { ...body.position }]));
    let movements = 0;
    for (let i = 0; i < 600; i++) {
      const frame = playback.tick(1 / 60);
      motion.update(frame, 1 / 60, false);
      for (const [id, body] of motion.bodies) {
        const previous = positions.get(id);
        if (previous) {
          const distance = Math.hypot(body.position.x - previous.x, body.position.y - previous.y);
          expect(distance).toBeLessThan(85);
          if (distance > 0) movements++;
        }
        positions.set(id, { ...body.position });
      }
      if (!frame.pending) break;
    }
    expect(movements).toBeGreaterThan(20);
    expect(playback.getSnapshot()).toBe(false);
  });
  it('keeps floating buffs above the field even when stacks and VFX scale grow', () => {
    const sides: Array<'player' | 'enemy'> = ['player', 'enemy'];
    for (const side of sides) {
      for (const stacks of [1, 10, 1000]) {
        for (const vfxScale of [0.5, 1, 3]) {
          const image = {
            position: 'floating',
            image: 'moon.png',
            stacksScale: 0.1,
          } satisfies NonNullable<Buff['combatImage']>;
          const position = floatingBuffPlacement(
            { side, kind: 'party', slot: 10 },
            { ...buff(image), stacks },
            image,
            0,
            vfxScale,
          );
          expect(position.y + (position.height * vfxScale) / 2).toBeLessThanOrEqual(175);
          expect(side === 'player' ? position.x < 800 : position.x > 800).toBe(true);
        }
      }
    }
  });

  it.each(['guardian', 'companion'] as const)(
    'plays %s attack artwork then returns to idle',
    (position) => {
      const state = fight();
      if (!state.playerState) throw new Error('Missing player');
      const puppet = buff({
        position,
        image: 'puppet.png',
        scale: 1.4,
        attackImage: { image: 'puppet-attack.png', imageOffset: { x: 3, y: -2 } },
        executeImage: { image: 'puppet-execute.png', scale: 1 },
      });
      state.playerState.buffs = [puppet];
      const playback = new CombatPresentation(state);
      const motion = new ArenaMotion();
      const initial = playback.tick(0);
      motion.update(initial, 0, false);
      const actor = initial.scene.actors.find((entry) => entry.kind === position);
      if (!actor) throw new Error('Missing puppet');
      expect(actor.portraits.offensive).toEqual({
        image: 'puppet-attack.png',
        scale: 1.4,
        imageOffset: { x: 3, y: -2 },
      });
      expect(actor.portraits.utility.image).toBe('puppet-execute.png');
      state.playerState.vfxCues = [
        {
          ...cue(),
          emitter: { kind: 'buff', name: puppet.name, avatar: true },
        },
      ];
      playback.capture(state);
      let sawAttack = false;
      for (let i = 0; i < 150; i++) {
        motion.update(playback.tick(0.02), 0.02, false);
        const body = motion.bodies.get(actor.id);
        if (body?.actor.portraits[body.pose].image === 'puppet-attack.png') sawAttack = true;
      }
      expect(sawAttack).toBe(true);
      expect(motion.bodies.get(actor.id)?.pose).toBe('idle');
      puppet.combatImage = { position, image: 'puppet.png' };
      const fallback = captureArenaScene(state, 1).actors.find((entry) => entry.kind === position);
      expect(fallback?.portraits.offensive.image).toBe('puppet.png');
    },
  );

  it('lets a newly summoned guardian act after an earlier instance with the same identity died', () => {
    const state = fight();
    if (!state.playerState) throw new Error('Missing player');
    const guardian: Buff = {
      ...buff({ position: 'guardian', image: 'guardian.png' }),
      stacks: 1,
    };
    state.playerState.buffs = [guardian];
    const playback = new CombatPresentation(state),
      motion = new ArenaMotion();
    const initial = playback.tick(0);
    motion.update(initial, 0, false);
    const id = initial.scene.actors.find((actor) => actor.kind === 'guardian')?.id;
    if (!id) throw new Error('Missing guardian');
    state.playerState.buffs = [];
    playback.capture(state);
    for (let i = 0; i < 100; i++) motion.update(playback.tick(0.02), 0.02, false);
    expect(motion.bodies.has(id)).toBe(false);
    state.playerState.buffs = [{ ...guardian }];
    state.playerState.vfxCues = [
      {
        ...cue(),
        emitter: { kind: 'buff', name: guardian.name, avatar: true },
      },
    ];
    playback.capture(state);
    for (let i = 0; i < 100; i++) motion.update(playback.tick(0.02), 0.02, false);
    expect(motion.bodies.get(id)?.death).toBeUndefined();
    expect(motion.bodies.get(id)?.actor.hp).toBeGreaterThan(0);
    expect(motion.visible(playback.tick(0)).some((body) => body.actor.id === id)).toBe(true);
  });
  it('leaves a real burst round with identical damage, resources, logs, buffs and rewards', () => {
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.5);
    try {
      const state = fight();
      state.player = {
        ...playerReducer(undefined, { type: '@@init' }).player,
        realm: 'coreFormation',
      };
      if (!state.playerState || !state.enemyState) throw new Error('Missing combatants');
      state.playerState.buffs = [
        buff({
          position: 'healthOrb',
          max: 'maxhp',
          segments: [{ amount: 'hp', colour: 'red' }],
        }),
      ];
      state.playerState.stance = {
        name: 'Test',
        techniques: [cue().technique, cue().technique],
      };
      state.enemyState.stance = { name: 'Test', techniques: [cue().technique] };
      const round = beginRound(state);
      const baseline = advanceRoundBurst(cloneCombatState(round));
      const presentation = new CombatPresentation(round);
      const animated = advanceRoundBurst(cloneCombatState(round), (step) =>
        presentation.capture(step),
      );
      expect(animated.playerState?.stats).toEqual(baseline.playerState?.stats);
      expect(animated.enemyState?.stats).toEqual(baseline.enemyState?.stats);
      expect(animated.combatLog).toEqual(baseline.combatLog);
      expect(animated.playerEffectTracking).toEqual(baseline.playerEffectTracking);
      expect(animated.enemyEffectTracking).toEqual(baseline.enemyEffectTracking);
      expect(
        animated.playerState?.buffs.map((buff) => [buff.name, buff.stacks, buff.stats]),
      ).toEqual(baseline.playerState?.buffs.map((buff) => [buff.name, buff.stacks, buff.stats]));
      expect(animated.loot).toEqual(baseline.loot);
      expect(animated.qi).toBe(baseline.qi);
      expect(baseline.combatLog.some((entry) => (entry.effects?.damage ?? 0) > 0)).toBe(true);
    } finally {
      random.mockRestore();
    }
  });
  it('freezes its clock when empty and never invents idle attacks', () => {
    const state = fight();
    const playback = new CombatPresentation(state);
    for (let i = 0; i < 100; i++) {
      const frame = playback.tick(0.05);
      expect(frame.clock).toBe(0);
      expect(frame.started).toEqual([]);
      expect(frame.rate).toBe(0);
    }
    release(state);
    playback.capture(state);
    expect(playback.getSnapshot()).toBe(true);
    let frame = playback.tick(0.05);
    for (let i = 0; i < 300 && frame.pending; i++) frame = playback.tick(0.05);
    expect(frame.pending).toBe(0);
    const clock = frame.clock;
    expect(playback.tick(0.1).clock).toBe(clock);
    expect(playback.getSnapshot()).toBe(false);
  });

  it('copies burst snapshots without changing simulation stats, effects, logs, inventory or rewards', () => {
    const state = fight();
    const playback = new CombatPresentation(state);
    const actor = state.playerState;
    if (!actor) throw new Error('Missing player');
    actor.buffs = [buff({ position: 'arc', image: 'sword.png' })];
    release(state);
    const stats = { ...actor.stats };
    const techniqueCount = actor.stance.techniques.length;
    const effects = structuredClone(actor.buffs.map((entry) => entry.stats));
    playback.capture(state);
    expect(actor.stats).toEqual(stats);
    expect(actor.buffs.map((entry) => entry.stats)).toEqual(effects);
    expect(state.combatLog).toEqual([]);
    expect(state.loot).toEqual([]);
    expect(actor.animations).toEqual([]);
    expect(actor.vfxCues).toBeUndefined();
    actor.buffs[0].stacks = 99;
    actor.stance.techniques.push(cue().technique);
    let frame = playback.tick(0.05);
    for (let i = 0; i < 200 && !frame.impacts.length; i++) frame = playback.tick(0.05);
    expect(frame.scene.actors.find((entry) => entry.id === 'player')?.buffs[0].stacks).toBe(4);
    expect(frame.scene.actors.find((entry) => entry.id === 'player')?.techniques).toHaveLength(
      techniqueCount,
    );
  });

  it('caps backlog speed, compresses routine releases and retains the killing contact', () => {
    const state = fight();
    const playback = new CombatPresentation(state);
    for (let i = 0; i < 150; i++) {
      release(state, i % 2 ? 'playerState' : 'enemyState');
      playback.capture(state);
    }
    if (!state.enemyState) throw new Error('Missing enemy');
    state.enemyState.stats.hp = 0;
    release(state);
    playback.capture(state);
    let deaths = 0,
      compressed = 0;
    for (let i = 0; i < 700; i++) {
      const frame = playback.tick(0.05);
      expect(frame.rate).toBeLessThanOrEqual(ARENA_MAX_RATE);
      deaths += frame.impacts.flatMap((event) => event.deaths).length;
      compressed = frame.compressed;
      if (!frame.pending) break;
    }
    expect(compressed).toBeGreaterThan(100);
    expect(deaths).toBe(1);
    expect(playback.getSnapshot()).toBe(false);
  });

  it('bounds live signature bursts while preserving their deciding impact', () => {
    const state = fight();
    if (!state.playerState || !state.enemyState) throw new Error('Missing fighters');
    const playback = new CombatPresentation(state);
    const signature = cue();
    signature.technique = { ...signature.technique, vfxPriority: 'signature' };
    for (let i = 0; i < 512; i++) {
      if (i === 511) state.enemyState.stats.hp = 0;
      state.playerState.vfxCues = [signature];
      state.playerState.animations = ['Offensive', 'attack'];
      playback.capture(state);
    }
    playback.setOutcome('victory');
    const queued = playback.tick(0, 1, () => false);
    expect(queued.pending).toBeLessThanOrEqual(65);
    expect(queued.compressed).toBeGreaterThan(400);
    let deaths = 0;
    for (let i = 0; i < 3000 && playback.getSnapshot(); i++)
      for (const impact of playback.tick(0.1).impacts) deaths += impact.deaths.length;
    expect(deaths).toBe(1);
    expect(playback.getResultSnapshot()).toBe(true);
  });

  it('plays every recorded release through a backlog even for a fighter who later dies', () => {
    const state = fight();
    const playback = new CombatPresentation(state);
    playback.seek(state);
    const expected = 40;
    for (let i = 0; i < expected; i++) {
      release(state, i % 2 === 0 ? 'enemyState' : 'playerState');
      if (i === expected - 1 && state.enemyState) state.enemyState.stats.hp = 0;
      playback.capture(state);
    }
    let released = 0;
    let deaths = 0;
    // The second actor is loaded, but the first recorded action belongs to their opponent.
    expect(playback.tick(0.05, 1, (event) => event.revision !== 1).started).toEqual([]);
    const startOrder: number[] = [];
    for (let i = 0; i < 2000 && playback.getSnapshot(); i++) {
      const frame = playback.tick(0.05);
      startOrder.push(...frame.started.map((event) => event.revision));
      released += frame.started.filter((event) => event.attack).length;
      deaths += frame.impacts.flatMap((event) => event.deaths).length;
      expect(frame.compressed).toBe(0);
    }
    expect(released).toBe(expected);
    expect(startOrder).toEqual([...startOrder].sort((a, b) => a - b));
    expect(deaths).toBe(1);
    expect(playback.getSnapshot()).toBe(false);
  });

  it('kills on contact while unrelated actors continue, then promotes the next horde member', () => {
    const state = fight(7);
    const playback = new CombatPresentation(state);
    const motion = new ArenaMotion();
    motion.update(playback.tick(0), 0, false);
    if (!state.enemyState) throw new Error('Missing enemy');
    state.enemyState.stats.hp = 0;
    release(state);
    playback.capture(state);
    state.enemies.shift();
    state.enemyState = createEnemyCombatEntity(enemy, {});
    playback.capture(state);
    release(state, 'enemyState');
    playback.capture(state);
    let struck = false,
      overlapping = false,
      promoted = false;
    for (let i = 0; i < 300; i++) {
      const frame = playback.tick(0.01);
      motion.update(frame, 0.01, false);
      if (frame.impacts.some((event) => event.deaths.length)) {
        struck = true;
        expect(motion.bodies.get('enemy:0')?.death?.elapsed).toBe(0);
      }
      const corpse = motion.bodies.get('enemy:0');
      if (
        corpse?.death &&
        corpse.death.elapsed < 0.36 &&
        frame.layers.some((layer) => layer.event.source === 'enemy:1')
      )
        overlapping = true;
      if (frame.scene.enemy === 'enemy:1') promoted = true;
      if (!frame.pending) break;
    }
    expect(struck).toBe(true);
    expect(overlapping).toBe(true);
    expect(promoted).toBe(true);
    for (let i = 0; i < 50; i++) motion.update(playback.tick(0.02), 0.02, false);
    const living = motion
      .visible(playback.tick(0))
      .filter((body) => body.actor.side === 'enemy' && !body.actor.waiting);
    const positions = living.map(
      (body) => `${Math.round(body.position.x)},${Math.round(body.position.y)}`,
    );
    expect(new Set(positions).size).toBe(living.length);
  });

  it('renders the active horde at full opacity and marks only out-of-range members waiting', () => {
    const scene = captureArenaScene(fight(10), 10);
    expect(scene.actors.filter((actor) => actor.kind === 'reserve' && !actor.waiting)).toHaveLength(
      4,
    );
    expect(scene.actors.filter((actor) => actor.waiting)).toHaveLength(5);
  });

  it('retains every authored buff placement and stable guardian identity when another buff expires', () => {
    const state = fight();
    const actor = state.playerState;
    if (!actor) throw new Error('Missing player');
    actor.buffs = [
      buff({ position: 'floating', image: 'sun.png' }),
      buff({ position: 'ground', image: 'flowers.png' }),
      buff({ position: 'arc', image: 'sword.png' }),
      buff({ position: 'halo', image: 'halo.png' }),
      buff({ position: 'scatter', image: 'cloud.png' }),
      buff({ position: 'formation', image: 'meteor.png' }),
      buff({ position: 'guardian', image: 'guardian.png' }),
      buff({ position: 'companion', image: 'friend.png' }),
      buff({ position: 'foreground', image: 'front.png' }),
      buff({ position: 'background', image: 'back.png' }),
      buff({ position: 'overlay', image: 'flow.png' }),
      buff({ position: 'avatarEffect', effect: 'glitch' }),
      buff({ position: 'baseStand', image: 'stand.png' }),
      buff({ position: 'transformation', idle: { image: 'beast.png' } }),
      buff({
        position: 'healthOrb',
        max: '100',
        segments: [{ amount: '25', colour: 'red' }],
      }),
    ];
    const scene = captureArenaScene(state, 1);
    const player = scene.actors.find((entry) => entry.id === 'player');
    expect(player?.buffs).toHaveLength(15);
    expect(player?.portraits.idle.image).toBe('beast.png');
    expect(player?.orbs?.[0].segments[0].value).toBe(25);
    const guards = scene.actors
      .filter((entry) => entry.kind === 'guardian')
      .map((entry) => entry.id);
    expect(guards).toHaveLength(4);
    actor.buffs.shift();
    expect(
      captureArenaScene(state, 1)
        .actors.filter((entry) => entry.kind === 'guardian')
        .map((entry) => entry.id),
    ).toEqual(guards);
  });
});

it.each(['blue', 'gray'] as const)(
  'preserves %s ghosts on fighters and their attached actors',
  (ghostly) => {
    const state = fight();
    const player = state.playerState;
    if (!player) throw new Error('Missing player');
    player.ghostly = ghostly;
    player.buffs = [
      buff({ position: 'companion', image: 'friend.png' }),
      buff({ position: 'guardian', image: 'guardian.png' }),
    ];
    const actors = captureArenaScene(state, 1).actors.filter((actor) => actor.side === 'player');
    expect(actors.length).toBeGreaterThan(1);
    expect(actors.every((actor) => actor.ghostly === ghostly)).toBe(true);
    player.ghostly = undefined;
    player.isPartyMember = true;
    expect(captureArenaScene(state, 1).actors.find((actor) => actor.id === 'player')?.ghostly).toBe(
      'blue',
    );
  },
);

it.each(['playerState', 'enemyState'] as const)(
  'routes darts through the twin cannon for %s only while both buffs are active',
  (side) => {
    const effect = forgeShardCannon.effects.find(
      (entry) => entry.kind === 'buffSelf' && !entry.hideBuff,
    );
    if (effect?.kind !== 'buffSelf') throw new Error('Missing cannon');
    for (const stacks of [0, 1]) {
      const state = fight();
      const source = state[side];
      if (!source) throw new Error('Missing source');
      source.buffs = [
        { ...effect.buff, stacks },
        { ...splinterBoreBuff, stacks: 3 },
      ];
      const playback = new CombatPresentation(state);
      source.vfxCues = [
        {
          attack: true,
          emitter: buffVfxEmitter(splinterBoreBuff, source),
          technique: buffVisualTechnique(
            splinterBoreBuff,
            [{ kind: 'damage', amount: { value: 0.1, stat: 'power' } }],
            source,
          ),
        },
      ];
      playback.capture(state);
      const event = nextStartedFrame(playback).started[0];
      expect(event.twinCannon).toBe(stacks > 0);
      expect(event.emitterBuff?.name).toBe(stacks > 0 ? 'Fragment Cannon' : 'Splinter Bore');
      expect(
        event.selections.some(
          (selection) => selection.choreography.sequence?.kind === 'fragment-cannon',
        ),
      ).toBe(stacks > 0);
      expect(source.buffs.map((buff) => buff.stacks)).toEqual([stacks, 3]);
    }
  },
);
