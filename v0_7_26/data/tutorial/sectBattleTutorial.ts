import type { Tutorial } from '../../types/tutorial';
import { tutorialContexts } from './tutorialContexts';

import { battleArtsTutorialFlag } from '../../battle/progressionFlags';

export const battleTutorialTargets = {
  tab: 'techniques-battle-arts-tab',
  player: 'battle-player-reserve',
  playerArts: 'battle-player-arts',
  martial: 'battle-martial-choice',
  special: 'battle-special-choice',
  utility: 'battle-utility-choice',
  deployPlayer: 'battle-deploy-player',
  reserve: 'battle-reserve',
  discipleArts: 'battle-disciple-arts',
  fillSquad: 'battle-fill-squad',
  fight: 'battle-begin-fight',
  playback: 'battle-playback',
};

export const battleArtsTutorial: Tutorial = {
  name: battleArtsTutorialFlag,
  contexts: ['techniques:battleArts'],
  autoStart: true,
  skippable: true,
  steps: [
    {
      kind: 'general',
      description:
        'Choose your battle arts here before deploying. During battle, your cultivator uses available arts automatically, giving priority to the slots on the right. Lifesaving arts react to danger separately.',
    },
    {
      kind: 'describe',
      elementId: battleTutorialTargets.martial,
      description:
        'Your Martial is your default attack. It sets your role and builds the resource used by your Special. Inspect its target and range when deciding where to place yourself.',
    },
    {
      kind: 'describe',
      elementId: battleTutorialTargets.special,
      description:
        'Check which resource your Special spends. Choose a Martial that produces that resource so your cultivator can use both arts during battle.',
    },
    {
      kind: 'describe',
      elementId: battleTutorialTargets.utility,
      description:
        'Utility arts add healing, protection, movement, or other support. Check their cooldowns and activation rules. Some movement arts activate once on the opening approach, when a suitable target is within range.',
    },
    {
      kind: 'general',
      description:
        'The Curator offers further assignments that unlock Lifesaving and Finisher slots as you advance. Hover over a locked slot to see the quest you need.',
    },
  ],
};

export const sectBattleTutorial: Tutorial = {
  name: 'sectBattleDeploymentTutorial',
  contexts: [tutorialContexts.battles],
  autoStart: true,
  skippable: true,
  steps: [
    {
      kind: 'general',
      description:
        'You command this battle by choosing your squad, arts, treasures, and starting positions. Once fighting begins, each cultivator moves and uses arts automatically.',
    },
    {
      kind: 'describe',
      elementId: battleTutorialTargets.fillSquad,
      description:
        'This is the battlefield. On the right you can see the enemy forces you must defeat. Select an enemy to inspect its arts before you decide which disciples to bring.',
    },
    {
      kind: 'describe',
      elementId: battleTutorialTargets.fillSquad,
      description:
        'Place your squad in the deployment area on the left. Start durable melee disciples towards the enemy, with ranged attackers and healers behind them. Inspect each disciple before choosing their position.',
    },
    {
      kind: 'describe',
      elementId: battleTutorialTargets.reserve,
      description:
        'These ten Outer Disciples are assigned to every practice match. Choose five for your squad and compare their arts in different formations. You can deploy yourself in one of those five positions too. Drag a disciple to the field to deploy them, or click one to inspect their battle arts.',
    },
    {
      kind: 'describe',
      elementId: battleTutorialTargets.reserve,
      description:
        'The symbols beneath a disciple show their school and role. Read their arts too. A healer needs allies within range, and a summoner may need room for creations beside the squad.',
    },
    {
      kind: 'describe',
      elementId: battleTutorialTargets.fillSquad,
      description:
        'Leave gaps when enemies have attacks that hit an area. Keep supporting disciples close enough for their arts to reach your front line. You can drag deployed disciples to adjust these distances.',
    },
    {
      kind: 'describe',
      elementId: battleTutorialTargets.fillSquad,
      description:
        'Read the mission briefing for reinforcements. Enemies can arrive behind your formation. A durable rear guard can give your ranged disciples time to respond.',
    },
    {
      kind: 'describe',
      elementId: battleTutorialTargets.fillSquad,
      description:
        'Click the treasure slots beside your deployment area to equip battle treasures you have found. Compare their effects with the squad you are bringing.',
    },
    {
      kind: 'describe',
      elementId: battleTutorialTargets.fight,
      description: 'Deploy at least one unit, then click here to begin the battle.',
    },
  ],
};
