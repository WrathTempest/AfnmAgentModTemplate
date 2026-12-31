import { RecipeItem } from '../../../../types';
import {
  formationAnchorPC,
  formationAnchorPCPlus,
  formationAnchorPCSublime,
} from '../../artefacts/formationAnchor';
import { formationToken } from '../../tokens/formationToken';
import { artefactBlankMap } from '../../material/artefactBlank';
import { eonGlass } from '../../material/eonGlass';
import { cosmicDroplet } from '../../material/cosmicDroplet';
import icon from '../../../../assets/item/recipe/artefactRecipe.png';

export const formationAnchorPCRecipe: RecipeItem = {
  kind: 'recipe',
  baseItem: formationAnchorPC,
  perfectItem: formationAnchorPCPlus,
  sublimeItem: formationAnchorPCSublime,
  realmProgress: 'Middle',
  difficulty: 'hard',
  ingredients: [
    { item: formationToken, quantity: 15 },
    { item: artefactBlankMap.pillarCreation, quantity: 1 },
    { item: eonGlass, quantity: 2 },
    { item: cosmicDroplet, quantity: 1 },
  ],
  name: 'Tempered Formation Core Anchor Recipe',
  description: `A recipe for a ${formationAnchorPC.name}.`,
  icon,
  stacks: 1,
  rarity: 'qitouched',
  realm: 'pillarCreation',
};
