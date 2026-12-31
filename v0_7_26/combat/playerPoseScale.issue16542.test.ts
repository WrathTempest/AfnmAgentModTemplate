import { describe, expect, it } from 'vitest';
import { yaoyu } from '../data/monsters/meridianOpening/yaoyu';
import { arenaPortraits, captureArenaScene } from '../screens/combat/presentation/scene';
import { arenaWeight } from '../screens/combat/presentation/weight';
import { createPlayerCombatEntity } from '../util/createPlayerCombatEntity';
import { initCombat } from './combatActions';
import { setupCombatState } from './monsterBalanceCheck';

const upload = {
  idle: 'dragon.png',
  idleScale: 0.86,
  idleOffset: { x: -7, y: -8 },
};

describe('custom player combat poses (#16542)', () => {
  it('keeps the uploaded idle framing when hit or using a technique', () => {
    const { player } = setupCombatState(yaoyu);
    if (!player) throw new Error('Missing player');
    const entity = createPlayerCombatEntity({ ...player, customImages: upload }, { previous: {} });
    const poses = arenaPortraits(entity);
    for (const pose of Object.values(poses)) {
      expect(pose).toMatchObject({
        image: 'customimg://dragon.png',
        scale: upload.idleScale,
        imageOffset: upload.idleOffset,
      });
    }
  });

  it('repairs the old idle scale on resume and respects a separately framed hit pose', () => {
    const payload = setupCombatState(yaoyu);
    if (!payload.player || !payload.playerState) throw new Error('Missing player');
    payload.player.customImages = {
      ...upload,
      hit: 'hit.png',
      hitScale: 1.2,
      hitOffset: { x: 4, y: 2 },
    };
    payload.playerState.renderScale = 1;
    const state = initCombat(payload, {}, []);
    const actor = captureArenaScene(state, 1).actors.find((entry) => entry.id === 'player');
    expect(actor?.portraits.idle.scale).toBe(upload.idleScale);
    expect(actor?.portraits.support).toMatchObject({
      scale: upload.idleScale,
      imageOffset: upload.idleOffset,
    });
    expect(actor?.portraits.hit).toMatchObject({
      image: 'customimg://hit.png',
      scale: 1.2,
      imageOffset: { x: 4, y: 2 },
    });
  });

  it('keeps normal movement speed when the player enlarges their upload', () => {
    const payload = setupCombatState(yaoyu);
    if (!payload.player) throw new Error('Missing player');
    payload.player.customImages = { ...upload, idleScale: 1.5 };
    const state = initCombat(payload, {}, []);
    const actor = captureArenaScene(state, 1).actors.find((entry) => entry.id === 'player');
    if (!actor) throw new Error('Missing player actor');
    expect(actor.scale).toBe(1.5);
    expect(actor.portraits.hit.scale).toBe(actor.scale);
    expect(arenaWeight(actor).duration).toBe(1);
  });
});
