import { createRealmbreakerQuest } from '../../../../util/combatQuestHelpers';
import { getNumericReward } from '../../../../util/getNumericReward';
import {
  immortalFangSocietyName,
  jingdiRiseName,
  northernRoadName,
  shanluFoothillsName,
  sinnersPitName,
  valleyOfHungrySoulsName,
} from '../../../locations/locationNames';
import { gorashiRealmbreaker } from '../../../monsters/bodyForging/gorashi';
import { hungryGhoulRealmbreaker } from '../../../monsters/bodyForging/hungryGhoul';
import { jurenzaiRealmbreaker } from '../../../monsters/bodyForging/jurenzai';
import { poeyuRealmbreaker } from '../../../monsters/bodyForging/poeyu';
import { xiaobuRealmbreaker } from '../../../monsters/bodyForging/xiaobu';
import { withFangToken } from './withFangToken';

const gorashiRealmbreakerHunt = withFangToken(
  createRealmbreakerQuest(
    gorashiRealmbreaker,
    northernRoadName,
    "Deep grunting punctuates the air as you approach the Gorashi Realmbreaker. It's massive form towers over you, and the ground shakes with each step it takes. Qi pulses off it in waves, the air around it thick with the scent of blood and death. This thing is a monster, and putting it down will take everything you have.",
    getNumericReward(5000, 'qiCondensation', 'Late'),
    1,
    immortalFangSocietyName, 1
  ),
  1,
);

const hungryGhoulRealmbreakerHunt = withFangToken(
  createRealmbreakerQuest(
    hungryGhoulRealmbreaker,
    sinnersPitName,
    "The stench of death and decay grows stronger as you approach the Ghoul Realmbreaker. It's hunched form is covered in rotting flesh, and its eyes glow with an unholy light. The air around it is thick with malevolence, the ground beneath it littered with the remains of desiccated and drained former cultivators. You must stop it here, before it can claim more victims.",
    getNumericReward(5000, 'qiCondensation', 'Late'),
    1,
    immortalFangSocietyName, 1
  ),
  1,
);

const jurenzaiRealmbreakerHunt = withFangToken(
  createRealmbreakerQuest(
    jurenzaiRealmbreaker,
    shanluFoothillsName,
    'The buzzing of tens of thousands of tiny wings fills the air as you approach the Jurenzai Realmbreaker. A swarm so thick it is almost a solid cloud, the insects that make it tearing everything around it to shreds. The Jurenzai itself is a monstrous thing, a bloated and twisted mockery of the insectoid creatures that make up its swarm. It is a creature of pure hunger, and it will not stop until it has consumed everything in its path.',
    getNumericReward(5000, 'qiCondensation', 'Late'),
    1,
    immortalFangSocietyName, 1
  ),
  1,
);

const poeyuRealmbreakerHunt = withFangToken(
  createRealmbreakerQuest(
    poeyuRealmbreaker,
    valleyOfHungrySoulsName,
    'The air is thick with the scent of blood and decay as you approach the Poeyu Realmbreaker. It is a massive creature, its body covered in thick, chitinous plates that gleam in the dim light, veins of qi pulsing just beneath its skin. As you approach, it raises its head and lets out a deafening roar, the sound of it echoing through the valley. This is a creature of pure destruction, and it must be stopped before it can cause any more harm.',
    getNumericReward(5000, 'qiCondensation', 'Late'),
    1,
    immortalFangSocietyName, 1
  ),
  1,
);

const xiaobuRealmbreakerHunt = withFangToken(
  createRealmbreakerQuest(
    xiaobuRealmbreaker,
    jingdiRiseName,
    'The ground trembles beneath your feet as something massive moves towards you, out of sight behind a rocky rise. The, with a deafening roar, the Xiaobu Realmbreaker crests the hill, its massive form blotting out the sun. Great clods of earth fly up behind it as it charges towards you, torn from the ground by the sheer force of its passage. You will need to stop it here, before it can cause any more destruction.',
    getNumericReward(5000, 'qiCondensation', 'Late'),
    1,
    immortalFangSocietyName, 1
  ),
  1,
);

export const rank1 = [
  gorashiRealmbreakerHunt,
  hungryGhoulRealmbreakerHunt,
  jurenzaiRealmbreakerHunt,
  poeyuRealmbreakerHunt,
  xiaobuRealmbreakerHunt,
];
