import { ItemKind } from '../types/item';

export const getItemBorderCol = (kind: ItemKind): string => {
  switch (kind) {
    case 'technique':
    case 'manual':
      return '#a36585';
    case 'treasure':
    case 'battle_treasure':
      return 'gold';
    case 'material':
      return '#d1983d';
    case 'clothing':
      return '#6acacc';
    case 'talisman':
      return '#5e65b8';
    case 'artefact':
      return '#bf432a';
    case 'pill':
    case 'concoction':
    case 'consumable':
      return '#7c4c85';
    case 'reagent':
      return '#961a5c';
    case 'cauldron':
      return '#32bf50';
    case 'flame':
      return '#e36307';
    case 'breakthrough':
    case 'pillar_shard':
      return '#edac07';
    case 'fruit':
      return '#68b521';
    case 'recuperation':
      return '#08d141';
    case 'recipe':
      return '#c1c29b';
    case 'mount':
      return '#a7ccbb';
    case 'elixir':
      return '#0ea803';
    case 'flare':
      return '#e3e2a1';
    case 'action':
      return 'goldenrod';
    case 'transport_seal':
      return '#297eb3';
    case 'enchantment':
      return '#e8e09b';
    case 'mystical_key':
      return '#400361';
    case 'condensation_art':
      return 'cyan';
    case 'formation':
      return 'darkgray';
    case 'trophy':
      return 'gold';
    case 'blueprint':
      return 'SteelBlue';
    case 'attunement_gem':
    case 'misc':
    case 'token':
      return 'gold';
    case 'upgrade':
      return 'cyan';
    case 'life_essence':
      return '#32CD32'; // Vibrant green to match growth/life theme
    case 'device':
      return '#D4AF37'; // Golden for mystical devices
    case 'ore_extractor':
      return '#b08d57'; // Bronzed metal, evoking ore and machinery
    case 'pillar_pattern':
      return '#edac07'; // Same as pillar_shard - related to pillar arts
    case 'local_map':
      return '#c1c29b'; // Similar to recipe - a consumable document
  }
};
