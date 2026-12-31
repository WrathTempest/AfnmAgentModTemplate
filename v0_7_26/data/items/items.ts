import { heavenfallTreasures } from './heavenfallTreasures';
import { innateItemCorruptions } from '../../util/itemCorruption';
import { attunementGem, craftingAttunementGem } from './attunementGems';
import { tutorialFestivalItems } from './tutorialFestivalItems';
import { battleTreasures } from './battleTreasures/battleTreasures';
import { Item } from '../../types/item';
import { essences } from '../life/essence/essences';
import { manuals } from '../manuals/manuals';
import { mysticalRegionKeys } from '../mysticalRegion/keys/keys';
import { oreExtractorList } from './oreExtractor/oreExtractors';
import { artefacts } from './artefacts/artefacts';
import { blueprints } from './blueprints/blueprints';
import { breakthroughs } from './breakthrough/breakthroughs';
import { cauldrons } from './cauldron/cauldrons';
import { clothings } from './clothing/clothings';
import { formationParts } from './combatConsumables/formationParts/formationParts';
import { consumables } from './combatConsumables/throwables/consumables';
import { concoctions } from './concoctions/concoctions';
import { condensationArts } from './condensationArt/condensationArts';
import { devices } from './device/gardenDevices';
import { elixirs } from './elixir/elixirs';
import { enchantmentItems } from './enchantment/enchantments';
import { flames } from './flames/flames';
import { flares } from './flares/flares';
import { formations } from './formation/formations';
import { fruits } from './fruit/fruits';
import { lifespanFruits } from './fruit/lifespanFruit';
import { localMaps } from './localMaps/localMaps';
import { materials } from './material/materials';
import { mounts } from './mount/mounts';
import { cruiserShot } from './mount/cruiserShot';
import { pillarShards } from './pillarShards/pillarShards';
import { pillarPatterns } from './pillarPatterns/pillarPatterns';
import { pills } from './pills/pills';
import { recipes } from './recipes/recipes';
import { talismans } from './talisman/talismans';
import { craftingTechniqueItems } from './technique/craftingTechniques';
import { crystals } from './technique/crystal';
import { enhancementDust } from './technique/dust';
import { shards } from './technique/shard';
import { techniqueItems } from './technique/techniques';
import { miscItems } from './misc/misc';
import { tokens } from './tokens/tokens';
import { transportSeals } from './transportSeals/transportSeals';
import { treasures } from './treasure/treasures';
import { trophies } from './trophies/trophies';
import { unknownItem } from './unknownItem';
import { upgradeJades } from './upgradeJade';

export const items: Item[] = [
  attunementGem,
  craftingAttunementGem,
  ...heavenfallTreasures,
  ...battleTreasures,
  ...tutorialFestivalItems,
  ...artefacts,
  ...breakthroughs,
  ...cauldrons,
  ...clothings,
  ...devices,
  ...elixirs,
  ...fruits,
  ...materials,
  ...mounts,
  cruiserShot,
  ...pills,
  ...recipes,
  ...talismans,
  ...treasures,
  ...flares,
  ...shards,
  ...crystals,
  ...techniqueItems,
  ...craftingTechniqueItems,
  ...flames,
  ...transportSeals,
  enhancementDust,
  unknownItem,
  ...enchantmentItems,
  ...mysticalRegionKeys,
  ...condensationArts,
  ...formations,
  ...pillarShards,
  ...pillarPatterns,
  ...trophies,
  ...blueprints,
  ...concoctions,
  ...lifespanFruits,
  ...tokens,
  ...miscItems,
  ...upgradeJades,
  ...formationParts,
  ...consumables,
  ...manuals,
  ...essences,
  ...localMaps,
  ...oreExtractorList,
];

export const itemMap: { [key: string]: Item } = items.reduce(function (map, obj) {
  map[obj.name] = obj;
  if (obj.corruption) innateItemCorruptions.set(obj.name, obj.corruption.name);
  return map;
}, {});

console.log('Loaded items', Date.now());
