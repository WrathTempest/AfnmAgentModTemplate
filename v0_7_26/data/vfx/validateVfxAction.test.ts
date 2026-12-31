import { describe, expect, it } from 'vitest';
import type { VfxAction } from '../../types/vfx';
import { combatVfx } from './vfx';
import { validateVfxAction } from './validateVfxAction';
import { meridianLightningVfx } from './actions/meridian-lightning';
import { forgingSwordVfx } from './actions/forging-sword';
import { windSprite } from './sprites/wind';
import { mistScythe } from './materials/mist-scythe';
import { scarRend } from './materials/scar-rend';

const authored = import.meta.glob<Record<string, VfxAction>>('./actions/*.ts', { eager: true });

describe('VFX delivery contracts', () => {
  it('reserves impact-only artwork for the caster itself', () => {
    const local: VfxAction = { ...forgingSwordVfx, delivery: 'contact', material: undefined };
    expect(validateVfxAction(local, 'self')).toEqual([]);
    expect(validateVfxAction(local, 'other')).toContain(
      'another recipient requires a source-to-target delivery',
    );
    expect(validateVfxAction({ ...local, delivery: 'support' }, 'other')).toContain(
      'another recipient requires a source-to-target delivery',
    );
  });
  it('checks every authored action, including the battle demo and direct overrides', () => {
    for (const [path, exports] of Object.entries(authored))
      for (const action of Object.values(exports))
        expect(validateVfxAction(action), path).toEqual([]);
  });

  it('checks inline actions and keeps beneficial releases in their own pool', () => {
    for (const definition of Object.values(combatVfx)) {
      for (const action of [...definition.attack, ...definition.support])
        expect(validateVfxAction(action), `${definition.name}/${action.name}`).toEqual([]);
      expect(definition.support.every((action) => action.delivery === 'support')).toBe(true);
      expect(definition.attack.every((action) => action.delivery !== 'support')).toBe(true);
    }
  });

  it('rejects impact artwork flown as a projectile', () => {
    expect(validateVfxAction({ ...forgingSwordVfx, material: windSprite })).toContain(
      'arc-volley requires projectile material',
    );
  });
  it.each([mistScythe, scarRend])(
    'rejects travelling motion for the stationary $name sheet',
    (material) => {
      expect(validateVfxAction({ ...forgingSwordVfx, delivery: 'sweep', material })).toContain(
        'sweep requires sweep material',
      );
    },
  );

  it('rejects lightning that can only paint its preparation flash', () => {
    expect(validateVfxAction({ ...meridianLightningVfx, lightning: undefined })).toContain(
      'lightning requires bolt configuration',
    );
  });

  it('rejects a field made by holding an impact frame in place', () => {
    expect(
      validateVfxAction({ ...forgingSwordVfx, delivery: 'field', material: undefined }),
    ).toContain('field requires ground material');
  });
});
