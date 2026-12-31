import { ManualItem } from '../../../types';
import { plantMartyrLily } from '../../techniques/blossom/manual/2/plantMartyrLily';
import { ironRose } from '../../techniques/blossom/1/ironRose';
import { radiantRose } from '../../techniques/blossom/2/radiantRose';
import { seedFragrantRose } from '../../techniques/blossom/2/seedFragrantRose';
import { seedIronRose } from '../../techniques/blossom/2/seedIronRose';
import { lifeFromDecay } from '../../techniques/blossom/1/lifeFromDecay';

export const martyrLilySacrificialArtManual: ManualItem = {
  name: 'Martyr Lily Sacrificial Art',
  icon: plantMartyrLily.icon,
  realm: 'meridianOpening',
  kind: 'manual',
  highlightTechnique: plantMartyrLily.name,
  style: {
    name: 'Martyr Lily Sacrificial Art',
    stances: [
      {
        name: 'Shelter the Lily',
        stance: [ironRose.name, ironRose.name, ironRose.name, radiantRose.name],
        stanceRule: { kind: 'opener', position: 0 },
      },
      {
        name: 'Sow the Border',
        stance: [seedFragrantRose.name, radiantRose.name, seedIronRose.name, seedIronRose.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Spend the Bloom',
        stance: [plantMartyrLily.name, ironRose.name, radiantRose.name, radiantRose.name],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Raise the Bed Again',
        stance: [lifeFromDecay.name, plantMartyrLily.name, radiantRose.name, radiantRose.name],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    "Precision in qi manipulation unlocks a Blossom cultivator's true potential, for the greater their control, the more variants they can wield. After Progenitor Dong Tiang's ascension, scholars dedicated themselves to studying his techniques, and even now new blossoms continue to emerge from their research. Radiant Blossoms were one such discovery, life-aspected flowers that channel vitality back into the cultivator, mending wounds and restoring stamina before rot claims them. This manual builds upon that foundation, demanding mastery over multiple blossom types simultaneously while weaponising the very decay they inevitably produce.",
  stacks: 1,
  rarity: 'qitouched',
};
