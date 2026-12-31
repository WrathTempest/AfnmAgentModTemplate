import { writeFileSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { expect, it } from 'vitest';
import { techniqueMap } from '../techniques/techniques';
import { getTechniqueTypes } from '../../util/techniqueTypes';
import { itemMap } from '../items/items';
import {
  stableJson,
  techniqueCatalogSchema,
} from '../../../firebase/functions/src/guidanceBuildModel';

it('exports the vanilla technique registry for guidance validation when requested', () => {
  const catalog = techniqueCatalogSchema.parse({
    techniques: Object.keys(techniqueMap).sort((a, b) => a.localeCompare(b, 'en')),
    schools: Object.fromEntries(
      Object.values(techniqueMap).map((technique) => [
        technique.name,
        getTechniqueTypes(technique),
      ]),
    ),
    equipment: Object.fromEntries(
      Object.values(itemMap)
        .filter((item) =>
          ['clothing', 'mount', 'talisman', 'artefact', 'condensation_art'].includes(item.kind),
        )
        .map((item) => [item.name, { kind: item.kind, realm: item.realm }]),
    ),
  });
  expect(catalog.equipment['Prismatic Tide Mirror S']).toEqual({
    kind: 'artefact',
    realm: 'lifeFlourishing',
  });
  expect(catalog.techniques.length).toBeGreaterThan(100);
  expect(Object.keys(catalog.schools).sort()).toEqual([...catalog.techniques].sort());
  if (process.env.EXPORT_GUIDANCE_CATALOG === '1') {
    writeFileSync(
      'firebase/functions/src/guidanceTechniqueCatalog.gz',
      gzipSync(stableJson(catalog), { level: 9 }),
    );
  }
});
