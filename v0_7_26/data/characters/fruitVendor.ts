import { genericWoman4 } from './generic/genericWoman4';
import { Character } from '../../types/character';

// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, adult woman, short adult, sturdy build, round cheeks, black hair, high ponytail, cloth hair tie, plain medium gray hip-length jacket, loose sleeves, cloth frog closures, light gray inner collar, tied waist sash, knee-length split overskirt, cropped gray trousers, cloth slippers, hand on hip, open folding fan held low, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, natural fabric folds, simple background, white background

import { TechniqueElement, techniqueElements } from '../../types/element';
import { fruitIIIMap, fruitIMap, fruitIVMap, fruitVMap } from '../items/fruit/fruits';

export const fruitVendorsIIMap: Omit<Record<TechniqueElement, Character>, 'none'> = {} as Omit<
  Record<TechniqueElement, Character>,
  'none'
>;
export const fruitVendorsII: Character[] = techniqueElements
  .filter((e) => e !== 'none')
  .map((e): Character => {
    const characterName = `fruitVendorII${e}`;
    const character: Character = {
      ...genericWoman4,
      gender: 'female',
      name: characterName,
      displayName: 'Fruit Vendor',
      allegiance: undefined,
      bio: 'A spirit fruit vendor, stocking all manner of spirit fruits.',
      condition: '0',
      definitions: [
        {
          condition: '1',
          kind: 'neutral',
          realm: 'bodyForging',
          realmProgress: 'Late',
          stats: [],
          encounters: [],
          shopInteraction: [
            {
              condition: '1',
              stock: {
                mundane: [],
                bodyForging: [{ ...fruitIMap[e], stacks: 20 }],
                meridianOpening: [],
                qiCondensation: [],
                coreFormation: [],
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
    fruitVendorsIIMap[e] = character;

    return character as Character;
  });

export const fruitVendorsIIIMap: Omit<Record<TechniqueElement, Character>, 'none'> = {} as Omit<
  Record<TechniqueElement, Character>,
  'none'
>;
export const fruitVendorsIII: Character[] = techniqueElements
  .filter((e) => e !== 'none')
  .map((e): Character => {
    const characterName = `fruitVendorIII${e}`;
    const character: Character = {
      ...genericWoman4,
      gender: 'female',
      name: characterName,
      displayName: 'Fruit Vendor',
      allegiance: undefined,
      bio: 'A spirit fruit vendor, stocking all manner of spirit fruits.',
      condition: '0',
      definitions: [
        {
          condition: '1',
          kind: 'neutral',
          realm: 'meridianOpening',
          realmProgress: 'Late',
          stats: [],
          encounters: [],
          shopInteraction: [
            {
              condition: '1',
              stock: {
                mundane: [],
                bodyForging: [],
                meridianOpening: [],
                qiCondensation: [
                  { ...fruitIMap[e], stacks: 20 },
                  { ...fruitIIIMap[e], stacks: 20 },
                ],
                coreFormation: [{ ...fruitIVMap[e], stacks: 20 }],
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
    fruitVendorsIIIMap[e] = character;

    return character as Character;
  });

export const fruitVendorsVMap: Omit<Record<TechniqueElement, Character>, 'none'> = {} as Omit<
  Record<TechniqueElement, Character>,
  'none'
>;
export const fruitVendorsV: Character[] = techniqueElements
  .filter((e) => e !== 'none')
  .map((e): Character => {
    const characterName = `fruitVendorsV${e}`;
    const character: Character = {
      ...genericWoman4,
      gender: 'female',
      name: characterName,
      displayName: 'Fruit Vendor',
      allegiance: undefined,
      bio: 'A spirit fruit vendor, stocking all manner of spirit fruits.',
      condition: '0',
      definitions: [
        {
          condition: '1',
          kind: 'neutral',
          realm: 'coreFormation',
          realmProgress: 'Late',
          stats: [],
          encounters: [],
          shopInteraction: [
            {
              condition: '1',
              stock: {
                mundane: [],
                bodyForging: [],
                meridianOpening: [],
                qiCondensation: [
                  { ...fruitIMap[e], stacks: 20 },
                  { ...fruitIIIMap[e], stacks: 20 },
                ],
                coreFormation: [{ ...fruitIVMap[e], stacks: 20 }],
                pillarCreation: [{ ...fruitVMap[e], stacks: 10 }],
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
    fruitVendorsVMap[e] = character;

    return character as Character;
  });
