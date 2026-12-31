import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { EnemyEntity } from '../types/entity';
import type { CombatStep, EventStep } from '../types/event';
import type { GameLocation } from '../types/location';
import type { Realm, RealmProgress } from '../types/realm';
import { monsters } from '../data/monsters/monsters';
import { quests } from '../data/quests/quests';
import { locations, locationMap } from '../data/locations/locations';
import { getExpectedBattlesense } from './getExpectedBattlesense';

vi.mock('../data/monsters/monsters', () => ({ monsters: [] }));
vi.mock('../data/quests/quests', () => ({ quests: [] }));
vi.mock('../data/locations/locations', () => ({ locations: [], locationMap: {} }));

const enemy = (
  name: string,
  realm: Realm = 'meridianOpening',
  realmProgress: RealmProgress = 'Late',
): EnemyEntity => ({
  name,
  realm,
  realmProgress,
  image: '',
  imageScale: 1,
  difficulty: 'medium',
  battleLength: 'medium',
  stances: [],
  stanceRotation: [],
  rotationOverrides: [],
  drops: [],
});

const combat = (enemies: EnemyEntity[]): CombatStep => ({
  kind: 'combat',
  enemies,
  victory: [],
  defeat: [],
});

const location = (name: string, realm: Realm): GameLocation => ({
  name,
  realm,
  description: '',
  image: '',
  icon: '',
  screenEffect: 'dust',
  music: 'Sect',
  ambience: 'SectHall',
  position: { x: 0, y: 0 },
  size: 'normal',
  unlocks: [],
});

const addQuest = (steps: EventStep[], locationName = '') => {
  quests.push({
    name: `Quest ${quests.length}`,
    description: '',
    category: 'side',
    rewards: [],
    steps: [{ kind: 'event', hint: '', event: { location: locationName, steps } }],
  });
};

describe('available first-kill Battle Sense through Late realm', () => {
  beforeEach(() => {
    monsters.splice(0);
    quests.splice(0);
    locations.splice(0);
    for (const name of Object.keys(locationMap)) delete locationMap[name];
  });

  it('includes earlier realms and every stage of the requested realm', () => {
    monsters.push(
      enemy('Earlier', 'bodyForging'),
      enemy('Early', 'meridianOpening', 'Early'),
      enemy('Middle', 'meridianOpening', 'Middle'),
      enemy('Late'),
      enemy('Next realm', 'qiCondensation', 'Early'),
    );
    expect(getExpectedBattlesense('bodyForging')).toBe(1);
    expect(getExpectedBattlesense('meridianOpening')).toBe(4);
    expect(getExpectedBattlesense('qiCondensation')).toBe(5);
  });

  it('deduplicates internal kill names across catalogs, quests and locations', () => {
    const base = enemy('Beast');
    monsters.push(base, { ...base, realmProgress: 'Early' });
    addQuest([
      {
        kind: 'choice',
        choices: [{ text: '', children: [combat([base, enemy('Beast Alpha')])] }],
      },
    ]);
    const area = location('Forest', 'meridianOpening');
    area.enemies = [{ enemy: base, intro: [], condition: '1', rarity: 'mundane' }];
    area.events = [{ event: [combat([enemy('Beast Alpha')])], condition: '1', rarity: 'mundane' }];
    locations.push(area);
    expect(getExpectedBattlesense('meridianOpening')).toBe(2);
  });

  it('excludes sparring and training puppets', () => {
    monsters.push({ ...enemy('Puppet'), isBeastPuppet: true });
    addQuest([{ ...combat([enemy('Sparring opponent')]), isSpar: true }]);
    expect(getExpectedBattlesense('meridianOpening')).toBe(0);
  });

  it('counts only the final kill identity of a multi-phase fight', () => {
    monsters.push({
      ...enemy('Opening phase'),
      phases: [enemy('Middle phase'), enemy('Final phase')],
    });
    addQuest([combat([enemy('Final phase')])]);
    expect(getExpectedBattlesense('meridianOpening')).toBe(1);
  });

  it('counts possible final phases from builders without counting opening phases', () => {
    addQuest([
      {
        ...combat([]),
        enemyBuilders: [
          {
            kind: 'randomPhases',
            options: [enemy('Opening'), enemy('Final A'), enemy('Final B')],
            finalPool: [enemy('Final A'), enemy('Final B')],
            phaseCount: 2,
          },
        ],
      },
    ]);
    expect(getExpectedBattlesense('meridianOpening')).toBe(2);
  });

  it('holds back fights in higher-realm locations until that realm', () => {
    const area = location('Future', 'qiCondensation');
    area.events = [
      { event: [combat([enemy('Location enemy')])], condition: '1', rarity: 'mundane' },
    ];
    locations.push(area);
    locationMap[area.name] = area;
    addQuest([combat([enemy('Quest enemy')])], area.name);
    expect(getExpectedBattlesense('meridianOpening')).toBe(0);
    expect(getExpectedBattlesense('qiCondensation')).toBe(2);
  });
});
