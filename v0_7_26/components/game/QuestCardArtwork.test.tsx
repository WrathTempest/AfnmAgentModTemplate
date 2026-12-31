// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import {
  bladeBallAlpha,
  xieziAlpha,
  madForgeSpiritAlpha,
} from '../../data/quests/coreFormationLocations/researchCampRequests';
import bladeBallImage from '../../assets/monster/bladeBall.png';
import xieziImage from '../../assets/monster/xiezi.png';
import forgeSpiritImage from '../../assets/monster/madForgeSpirit.png';
import soulImage from '../../assets/item/breakthrough/remembranceOfPower.png';
import elixirImage from '../../assets/item/elixir/condensedQiElixir.png';
import goldshardImage from '../../assets/item/breakthrough/meridianGoldshard.png';
import { rank1 } from '../../data/quests/celadonFlameBrewers/tasks/rank1';
import { rank2 } from '../../data/quests/celadonFlameBrewers/tasks/rank2';
import { rank3 } from '../../data/quests/celadonFlameBrewers/tasks/rank3';
import { rank4 } from '../../data/quests/celadonFlameBrewers/tasks/rank4';
import {
  guidanceSlipMissions,
  slipCombatMissions,
  slipCraftingMissions,
} from '../../data/quests/sectLocations/slipMissions';
import { sectBattleMissionQuests } from '../../data/quests/sectBattles/quests';
import { lifeFlourishingKillTheStormDragon } from '../../data/quests/sectBattles/lifeFlourishing/killTheStormDragon';
import { sectDiscipleVisuals } from '../../data/sect/sectDiscipleVisuals';
import starRivenMawImage from '../../assets/monster/Star-RivenMaw.png';
import fengHaoImage from '../../assets/monster/fengHao.png';
import type { Quest } from '../../types/quest';
import { QuestCard } from './QuestCard';
import { QuestCardArtwork } from './QuestCardArtwork';

afterEach(cleanup);

describe('request board commission artwork', () => {
  it.each([
    [bladeBallAlpha, bladeBallImage],
    [xieziAlpha, xieziImage],
    [madForgeSpiritAlpha, forgeSpiritImage],
  ] as const)('shows the actual creature for $0.name', (quest, image) => {
    const { container } = render(<QuestCardArtwork quest={quest} />);
    expect(container.querySelector('img')?.getAttribute('src')).toBe(image);
  });

  it('does not substitute a generic service icon when the quest has no subject artwork', () => {
    const quest: Quest = {
      name: 'No illustrated subject',
      description: '',
      category: 'requestBoard',
      steps: [],
      rewards: [],
    };
    const { container } = render(<QuestCardArtwork quest={quest} />);
    expect(container.querySelector('img')).toBeNull();
  });

  it.each([
    { name: 'Commission: Refine Shattered Crucible Ruin Remnants (V)', image: soulImage },
    { name: 'Commission: Distill Valley of Hungry Souls Energies (V)', image: elixirImage },
    { name: 'Commission: Refine Lower Yanshi Yun Island Remnants (V)', image: soulImage },
    { name: 'Commission: Refine Bone Pile Remnants (IV)', image: soulImage },
    { name: 'Commission: Distill Buzzing Ruins Energies (IV)', image: elixirImage },
    { name: 'Commission: Craft Meridian Goldshard Recipe', image: goldshardImage },
  ])('shows the finished item for $name', ({ name, image }) => {
    const quest = [...rank2, ...rank3].find((entry) => entry.name === name);
    expect(quest).toBeDefined();
    const { container } = render(<QuestCardArtwork quest={quest} />);
    expect(container.querySelector('img')?.getAttribute('src')).toBe(image);
  });

  it.each([...rank1, ...rank2, ...rank3, ...rank4.map((entry) => entry.quest)])(
    'has subject artwork for the Brewers commission $name',
    (quest) => {
      const { container } = render(<QuestCardArtwork quest={quest} />);
      expect(container.querySelector('img')?.getAttribute('src')).toBeTruthy();
    },
  );
});

describe('vault mission artwork', () => {
  it.each(slipCombatMissions)(
    'shows a boss phase for $name without rolling an encounter',
    (quest) => {
      const { container } = render(<QuestCardArtwork quest={quest} />);
      expect(container.querySelector('img')?.getAttribute('src')).toBe(starRivenMawImage);
    },
  );

  it('shows the Feng Hao for Ground the Storm Dragon', () => {
    const { container } = render(<QuestCardArtwork quest={lifeFlourishingKillTheStormDragon} />);
    expect(container.querySelector('img')?.getAttribute('src')).toBe(fengHaoImage);
  });

  it.each([...slipCraftingMissions, ...sectBattleMissionQuests])(
    'has subject artwork for $name',
    (quest) => {
      const { container } = render(<QuestCardArtwork quest={quest} />);
      expect(container.querySelector('img')?.getAttribute('src')).toBeTruthy();
    },
  );

  it.each(guidanceSlipMissions)('shows the assigned disciple portrait for $name', (quest) => {
    const portrait = sectDiscipleVisuals.femaleII.portrait;
    const { container } = render(
      <QuestCard title={quest.name} quest={quest} artworkImage={portrait} rewards={null} />,
    );
    expect(container.querySelector(`img[src="${portrait}"]`)).not.toBeNull();
  });
});
