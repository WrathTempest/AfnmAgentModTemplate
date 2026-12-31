import { beforeAll, describe, expect, it } from 'vitest';
import { mountainWardensStaff } from './mountainWardensStaff';
import { artefactPowerMult } from '../../../util/getExpectedPlayerPower';
import { createDefaultEntity } from '../../../util/buffTooltipHelpers';
import { executeArtefactTechnique } from '../../../combat/executeTechnique';
import { registerTriggerEffectFunc } from '../../../combat/effects/triggerEffects';
import { triggerEffectsImpl } from '../../../combat/effects/triggerEffectsImpl';
import type { CurrentCombatState } from '../../../types/combat';
import type { CombatArtefact } from '../../../types/entity';

beforeAll(() => registerTriggerEffectFunc(triggerEffectsImpl));

const fight = (barrier: number, temphp: number) => {
  const player = createDefaultEntity();
  const enemy = createDefaultEntity();
  enemy.entityType = 'Enemy';
  enemy.stats = { ...enemy.stats, hp: 100000, maxhp: 100000, barrier, maxbarrier: barrier, temphp };
  const artefact: CombatArtefact = { ...mountainWardensStaff, animations: [] };
  const state: CurrentCombatState = {
    player: undefined,
    playerState: player,
    breakthrough: undefined,
    playerStanceData: undefined,
    enemies: [],
    foughtEnemies: [],
    enemyState: enemy,
    lastEnemyStance: undefined,
    currentPhase: 0,
    allPhases: [],
    phaseTransitioning: false,
    roundNum: 1,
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
  return { player, enemy, artefact, state };
};

describe("Mountain Warden's Staff", () => {
  it('repeats the same paired attack seven times per round', () => {
    expect(mountainWardensStaff.techniques).toHaveLength(7);
    expect(
      mountainWardensStaff.techniques.every(
        (technique) => technique === mountainWardensStaff.techniques[0],
      ),
    ).toBe(true);
  });

  it('cannot hurt an opponent with neither barrier nor temporary health', () => {
    const { player, enemy, artefact, state } = fight(0, 0);
    executeArtefactTechnique(artefact.techniques[0], artefact, player, enemy, state);
    expect(enemy.stats.hp).toBe(100000);
  });

  it('strips barrier without a normal follow-up when temporary health is absent', () => {
    const { player, enemy, artefact, state } = fight(100000, 0);
    executeArtefactTechnique(artefact.techniques[0], artefact, player, enemy, state);
    expect(enemy.stats.barrier).toBeLessThan(100000);
    expect(enemy.stats.hp).toBe(100000);
  });

  it('adds a normal hit while temporary health remains', () => {
    const { player, enemy, artefact, state } = fight(0, 100000);
    executeArtefactTechnique(artefact.techniques[0], artefact, player, enemy, state);
    expect(enemy.stats.temphp).toBeLessThan(100000);
    expect(enemy.stats.temphp).toBe(
      100000 - Math.floor(2 * player.stats.artefactpower * artefactPowerMult[artefact.realm]),
    );
  });

  it('allows the normal hit to spill into health after exhausting temporary health', () => {
    const { player, enemy, artefact, state } = fight(0, 1);
    executeArtefactTechnique(artefact.techniques[0], artefact, player, enemy, state);
    expect(enemy.stats.temphp).toBe(0);
    expect(enemy.stats.hp).toBe(
      100001 - Math.floor(2 * player.stats.artefactpower * artefactPowerMult[artefact.realm]),
    );
  });
});
