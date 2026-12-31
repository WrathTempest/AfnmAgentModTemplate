import { genericMan7 } from '../../characters/generic/genericMan7';
import { EnemyEntity } from '../../../types/entity';

import { regenPillMap } from '../../items/pills/combatPills/regenPill';
import { healingPillMap } from '../../items/pills/combatPills/healingPill';
import { aggressiveAdvance } from '../../techniques/fist/2/aggressiveAdvance';
import { flashingFootwork } from '../../techniques/fist/2/flashingFootwork';
import { visualiseVictory } from '../../techniques/fist/2/visualiseVictory';
import { dragonInfusion } from '../../techniques/fist/3/dragonInfusion';
import { focusBlast } from '../../techniques/fist/2/focusBlast';
import { surgingFist } from '../../techniques/fist/3/surgingFist';
import { rendingClaw } from '../../techniques/fist/3/rendingClaw';
import { yichanCenser } from '../../items/artefacts/yichanCenser';
import { protectionTalismanMap } from '../../items/talisman/protectionTalisman';
import { rippleFist } from '../../techniques/fist/1/rippleFist';

export const angryGenericMaleCultivator2: EnemyEntity = {
  ...genericMan7,
  name: 'Angry Male Cultivator',

  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'hard',
  talismans: [protectionTalismanMap.qiCondensation],
  artefacts: [yichanCenser],
  battleLength: 'medium',
  pillsPerRound: 1,
  pills: [
    {
      condition: 'hp < 0.7 * maxhp',
      pill: regenPillMap.qiCondensation,
    },
    {
      condition: 'hp < 0.5 * maxhp',
      pill: healingPillMap.qiCondensation,
    },
  ],
  stances: [
    {
      name: 'setup',
      techniques: [
        aggressiveAdvance,
        flashingFootwork,
        visualiseVictory,
        surgingFist,
        visualiseVictory,
      ],
    },
    {
      name: 'attack1',
      techniques: [dragonInfusion, rippleFist, rippleFist, flashingFootwork, surgingFist],
    },
    {
      name: 'attack2',
      techniques: [dragonInfusion, focusBlast, rippleFist, flashingFootwork, rendingClaw],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack1',
    },
    {
      kind: 'single',
      stance: 'attack2',
    },
    {
      kind: 'single',
      stance: 'setup',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: '1',
      stance: 'setup',
    },
  ],
  drops: [],
};
