import { ManualItem } from '../../../types';
import { attunedWinds } from '../../techniques/cloud/manual/1/attunedWinds';
import { gatherClouds } from '../../techniques/cloud/1/gatherClouds';
import { windWall } from '../../techniques/cloud/1/windWall';
import { lightningStrike } from '../../techniques/cloud/1/lightningStrike';
import { thunderClap } from '../../techniques/cloud/1/thunderClap';

export const windShelterDisciplineManual: ManualItem = {
  name: 'Wind Shelter Discipline',
  icon: attunedWinds.icon,
  realm: 'bodyForging',
  kind: 'manual',
  highlightTechnique: attunedWinds.name,
  style: {
    name: 'Wind Shelter Discipline',
    stances: [
      {
        name: 'Brace the Rafters',
        stance: [gatherClouds.name, attunedWinds.name, windWall.name],
        stanceRule: { kind: 'rotation', position: 0 },
      },
      {
        name: 'Hold the Roof',
        stance: [gatherClouds.name, gatherClouds.name, windWall.name],
        stanceRule: { kind: 'rotation', position: 1 },
      },
      {
        name: 'Thunder on the Road',
        stance: [lightningStrike.name, windWall.name, thunderClap.name],
        stanceRule: { kind: 'rotation', position: 2 },
      },
    ],
  },
  description:
    "Though Progenitor Diao Gian reached the pinnacle of cultivation, she chose the life of a wanderer, bringing glory to the noble house of Gian whilst keeping them at arm's length. She protected them from destruction but rarely stayed to enjoy their gratitude, preferring the open road to ancestral halls. Unlike most ancestral techniques hoarded by bloodlines, this manual was penned by Diao Gian herself to document both defensive and offensive applications of Cloud affinity techniques. She distributed copies freely across the realm, hoping to arm those in lower realms with the means to defend their homes against calamity.",
  stacks: 1,
  rarity: 'qitouched',
};
