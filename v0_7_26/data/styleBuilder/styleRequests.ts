import { manualTechniques, manualTechniqueNames } from '../techniques/manualTechniques';
import { techniques } from '../techniques/techniques';
import * as bloodSpirit from '../techniques/blood/spirit/spiritTechniques';
import * as blossomSpirit from '../techniques/blossom/spirit/spiritTechniques';
import * as fistSpirit from '../techniques/fist/spirit/spiritTechniques';
import * as cloudSpirit from '../techniques/cloud/spirit/spiritTechniques';
import * as weaponSpirit from '../techniques/weapon/spirit/spiritTechniques';
import * as celestialSpirit from '../techniques/celestial/spirit/spiritTechniques';
import type { EnemyEntity } from '../../types/entity';
import {
  progenitorEchoes,
  progenitorEchoesVI,
} from '../monsters/progenitorEchoes/progenitorEchoes';
import { realms } from '../../types/realm';
import type { SectTechniqueSchool } from '../../types/sect';
import { resurrectionMark } from '../techniques/blood/2/resurrectionMark';
import { seedCycle } from '../techniques/blossom/2/seedCycle';
import { feilianStance } from '../techniques/fist/2/feilianStance';
import { zephyrWard } from '../techniques/cloud/2/zephyrWard';
import { reflectiveReforging } from '../techniques/weapon/2/reflectiveReforging';
import { endlessDark } from '../techniques/celestial/2/endlessDark';
import { celestialRod } from '../techniques/celestial/manual/2/celestialRod';

// Single-school techniques taught by the sect vault's Six Schools Compendium.
export const sectVaultTechniqueNames = new Set(
  [resurrectionMark, seedCycle, feilianStance, zephyrWard, reflectiveReforging, endlessDark].map(
    ({ name }) => name,
  ),
);

// Change this list to request styles for another set of featured techniques.
export const requestedStyleTechniques = [...manualTechniques];

// Manual techniques needed for a featured technique's effects to function.
// General synergies do not grant access to other manuals.
const manualDependencies: Record<string, string[]> = {
  'Heaven-Piercing Rods': [celestialRod.name],
};

const historicalTechniqueNames: Record<string, string[]> = {
  'Splinter Bore': ['Ten Thousand Darts'],
  'Drops of Calamity': ['Droplets of Calamity'],
};

export const progenitorDropletTechniqueNames = new Set(
  [
    ...bloodSpirit.spiritTechniques,
    ...blossomSpirit.spiritTechniques,
    ...fistSpirit.spiritTechniques,
    ...cloudSpirit.spiritTechniques,
    ...weaponSpirit.spiritTechniques,
    ...celestialSpirit.spiritTechniques,
  ]
    .filter((entry) => entry.dropletCost !== undefined)
    .map(({ name }) => name),
);

export const styleRequests = requestedStyleTechniques.map((technique) => {
  const school = Array.isArray(technique.type) ? technique.type[0] : technique.type;
  if (!technique.realm || school === 'none' || school === 'origin')
    throw new Error(`Invalid style request: ${technique.name}`);
  const realm = technique.realm;
  const primarySchool: SectTechniqueSchool = school;
  return {
    technique: technique.name,
    ...(historicalTechniqueNames[technique.name]
      ? { historicalNames: historicalTechniqueNames[technique.name] }
      : {}),
    realm,
    school: primarySchool,
    slots: realms.indexOf(realm) + 2,
    techniques: techniques
      .filter(
        (entry) =>
          entry.realm &&
          realms.indexOf(entry.realm) <= realms.indexOf(realm) &&
          !sectVaultTechniqueNames.has(entry.name) &&
          (entry.name === technique.name ||
            manualDependencies[technique.name]?.includes(entry.name) ||
            (!manualTechniqueNames.has(entry.name) &&
              !progenitorDropletTechniqueNames.has(entry.name))) &&
          entry.type === school,
      )
      .map((entry) => ({
        name: entry.name,
        maxInstances: entry.maxInstances,
        stanceRestriction: entry.stanceRestriction,
      })),
  };
});

export type StyleRequest = (typeof styleRequests)[number] & { echo?: EnemyEntity };

const progenitorSchools: Record<string, SectTechniqueSchool> = {
  'Echo of Diao Gian': 'cloud',
  'Echo of Dong Tiang': 'blossom',
  'Echo of Lu Bu Lin': 'celestial',
  'Echo of Ru Gong': 'blood',
  'Echo of Te Jinshu': 'weapon',
  'Echo of Ying Meihua': 'fist',
};

export const progenitorRequests: StyleRequest[] = [...progenitorEchoes, ...progenitorEchoesVI].map(
  (echo) => {
    const school = progenitorSchools[echo.name];
    if (!school) throw new Error(`Unknown progenitor: ${echo.name}`);
    return {
      echo,
      technique: `${echo.name} (${echo.realm})`,
      realm: echo.realm,
      school,
      slots: realms.indexOf(echo.realm) + 2,
      techniques: techniques
        .filter(
          (entry) =>
            entry.realm &&
            realms.indexOf(entry.realm) <= realms.indexOf(echo.realm) &&
            (Array.isArray(entry.type) ? entry.type.includes(school) : entry.type === school),
        )
        .map(({ name, maxInstances, stanceRestriction }) => ({
          name,
          maxInstances,
          stanceRestriction,
        })),
    };
  },
);
export const allStyleRequests: StyleRequest[] = [...styleRequests, ...progenitorRequests];
