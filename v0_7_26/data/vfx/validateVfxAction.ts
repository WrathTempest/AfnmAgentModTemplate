import type { VfxAction, VfxSprite } from '../../types/vfx';

/** Check delivery requirements without relying on asset or school names. */
export function validateVfxAction(
  action: VfxAction,
  recipient: 'self' | 'other' = action.delivery === 'support' ? 'self' : 'other',
): string[] {
  const problems: string[] = [];
  if (recipient === 'other' && (action.delivery === 'contact' || action.delivery === 'support'))
    problems.push('another recipient requires a source-to-target delivery');
  const material = (kinds: readonly VfxSprite['kind'][]) => {
    if (!action.material || !kinds.includes(action.material.kind))
      problems.push(`${action.delivery} requires ${kinds.join(' or ')} material`);
  };
  switch (action.delivery) {
    case 'beam':
    case 'binding':
      material(['beam']);
      break;
    case 'lightning':
      material(['beam']);
      if (!action.lightning) problems.push('lightning requires bolt configuration');
      break;
    case 'lightning-bolt':
      if (!action.lightning) problems.push('lightning requires bolt configuration');
      break;
    case 'ground-chain':
    case 'field':
      material(['ground']);
      break;
    case 'spray':
      material(['spray', 'beam', 'projectile']);
      break;
    case 'arc-volley':
    case 'rain':
    case 'orbit-dive':
    case 'converge':
      material(['projectile']);
      break;
    case 'sweep':
      material(['sweep']);
      break;
    case 'drain':
      if (!action.material && !action.trail) problems.push('drain requires a payload or tether');
      if (action.material) material(['projectile']);
      break;
  }
  if (action.trail && action.trail.kind !== 'beam') problems.push('trails require beam material');
  return problems;
}

export function assertVfxAction(action: VfxAction, recipient?: 'self' | 'other'): void {
  const problems = validateVfxAction(action, recipient);
  if (problems.length)
    throw new Error(`Invalid VFX action "${action.name}": ${problems.join(', ')}`);
}
