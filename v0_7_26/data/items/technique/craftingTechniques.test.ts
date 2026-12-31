import { describe, it, expect } from 'vitest';
import { t } from '../../../util/translation';
import { craftingTechniqueItems } from './craftingTechniques';
import { falseFusion } from '../../crafting/buffActions';

describe('craftingTechniqueItems description - issue #9442', () => {
  const item = craftingTechniqueItems.find((e) => e.technique === falseFusion.name);

  it('generates an item for the False Fusion technique', () => {
    expect(item).toBeDefined();
  });

  it('uses the player-facing displayName in its description, not the internal id', () => {
    const rendered = t(item!.description);

    expect(rendered).toContain('Strive for Completion');
    expect(rendered).not.toContain('False Fusion');
  });
});
