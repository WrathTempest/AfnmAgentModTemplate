import { describe, expect, it } from 'vitest';
import { getTechniqueDropletCost } from './getTechniqueDropletCost';

describe('getTechniqueDropletCost', () => {
  it('reduces a droplet technique cost by the flat reduction', () => {
    expect(getTechniqueDropletCost({ dropletCost: 3 }, 1)).toBe(2);
  });

  it('never reduces a droplet technique below one', () => {
    expect(getTechniqueDropletCost({ dropletCost: 1 }, 1)).toBe(1);
    expect(getTechniqueDropletCost({ dropletCost: 3 }, 10)).toBe(1);
  });

  it('leaves techniques without a droplet cost at zero', () => {
    expect(getTechniqueDropletCost({}, 1)).toBe(0);
  });
});
