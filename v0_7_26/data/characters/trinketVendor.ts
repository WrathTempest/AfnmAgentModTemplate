import { genericOldMan5 } from './generic/genericOldMan5';
import { Character, TechniqueElement, techniqueElements } from '../../types';
import { auctionParts } from '../items/combatConsumables/formationParts/auctionParts/auctionParts';
// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, elderly man, short adult, slight build, deeply lined face, narrow cheeks, protruding ears, pointed chin, balding head, wispy gray side hair, small gray goatee, bare upper lip, plain medium gray tunic, sleeveless light gray hip-length coat, cotton fabric, loose sleeves, narrow cloth sash, baggy trousers, cloth shoes, hunched posture, hands folded at abdomen, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

import { spiritCoreMap } from '../items/material/spiritCore';
import { crystalsIIIMap, crystalsIIMap, crystalsIVMap } from '../items/technique/crystal';

export const trinketVendorsMap: Omit<Record<TechniqueElement, Character>, 'none'> = {} as Omit<
  Record<TechniqueElement, Character>,
  'none'
>;
export const trinketVendors: Character[] = techniqueElements
  .filter((e) => e !== 'none')
  .map((e): Character => {
    const characterName = `trinketVendor${e}`;
    const character: Character = {
      ...genericOldMan5,
      gender: 'male',
      name: characterName,
      displayName: 'Trinket Vendor',
      allegiance: undefined,
      bio: 'A trinket vendor, stocking all manner of odds and ends.',
      condition: '0',
      definitions: [
        {
          condition: '1',
          kind: 'neutral',
          realm: 'qiCondensation',
          realmProgress: 'Early',
          stats: [],
          encounters: [],
          shopInteraction: [
            {
              condition: '1',
              stock: {
                mundane: [],
                bodyForging: [],
                meridianOpening: [
                  { ...spiritCoreMap.meridianOpening, stacks: 8 },
                  { ...crystalsIIMap[e], stacks: 1 },
                ],
                qiCondensation: [
                  ...auctionParts
                    .filter((a) => a.affinity == e && a.realm == 'qiCondensation')
                    .map((part) => ({ ...part, stacks: 6, valueTier: 5 })),
                  { ...spiritCoreMap.qiCondensation, stacks: 6 },
                  { ...crystalsIIIMap[e], stacks: 1 },
                ],
                coreFormation: [
                  ...auctionParts
                    .filter((a) => a.affinity == e && a.realm == 'coreFormation')
                    .map((part) => ({ ...part, stacks: 4, valueTier: 4 })),
                  { ...spiritCoreMap.coreFormation, stacks: 3 },
                  { ...crystalsIVMap[e], stacks: 1 },
                ],
                pillarCreation: [],
                lifeFlourishing: [],
                worldShaping: [],
                innerGenesis: [],
                soulAscension: [],
              },
              costMultiplier: 1,
              introSteps: [],
              exitSteps: [],
            },
          ],
          locations: [],
        },
      ],
    };
    trinketVendorsMap[e] = character;

    return character as Character;
  });
