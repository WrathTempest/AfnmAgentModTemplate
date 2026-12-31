import type { EnemyEntity } from '../../types/entity';
import type { Technique } from '../../types/technique';
import { genericMaleCultivator } from '../characters/genericMaleCultivator1';
import attackIcon from '../../assets/monster/techniques/attack3.png';
import blockIcon from '../../assets/monster/techniques/block2.png';

const straightPunch: Technique = {
  name: 'Straight Punch',
  icon: attackIcon,
  type: 'none',
  effects: [{ kind: 'damage', amount: { value: 1, stat: 'power' } }],
};
const raisedGuard: Technique = {
  name: 'Raised Guard',
  icon: blockIcon,
  type: 'none',
  effects: [{ kind: 'barrier', amount: { value: 0.5, stat: 'power' } }],
};

// Visuals: Village Finalist, stocky village contestant, plain tunic, cloth-wrapped hands, village boxer, tournament fighter
export const festivalFinalist: EnemyEntity = {
  name: 'Village Finalist',
  image: genericMaleCultivator.image,
  imageScale: 1,
  realm: 'mundane',
  realmProgress: 'Middle',
  difficulty: 'veryeasy',
  battleLength: '1round',
  statMultipliers: { power: 0.5 },
  stances: [{ name: 'Boxing', techniques: [straightPunch, raisedGuard] }],
  stanceRotation: [{ kind: 'single', stance: 'Boxing' }],
  rotationOverrides: [],
  drops: [],
};
