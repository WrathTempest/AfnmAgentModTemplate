import type { ScreenType } from '../../types/GameScreen';
import type { TranslatableString } from '../../types/translatable';
import type { MetricYear } from '../../util/playerMetrics';
import { t, tr } from '../../util/translation';

const activities: { label: TranslatableString; screens: ScreenType[] }[] = [
  {
    label: tr('Combat', undefined, 'screenLabel'),
    screens: [
      'combat',
      'battles',
      'tournament',
      'challengeBoard',
      'trainingGround',
      'discipleGuidance',
    ],
  },
  {
    label: tr('Crafting and gardening'),
    screens: [
      'crafting',
      'recipe',
      'reforge',
      'herbField',
      'tenThousandFlames',
      'enchantmentShop',
      'stoneCutting',
    ],
  },
  {
    label: tr('Cultivation', undefined, 'screenLabel'),
    screens: ['cultivation', 'pillarGrid', 'lifeScreen', 'altar', 'house'],
  },
  {
    label: tr('Exploration'),
    screens: ['map', 'mine', 'expedition', 'mysticalRegion', 'fallenStar', 'soulShardDelve'],
  },
  {
    label: tr('Stories and sect life'),
    screens: [
      'event',
      'mission',
      'requestBoard',
      'rumours',
      'sectRegistry',
      'guild',
      'dualCultivation',
    ],
  },
  { label: tr('Trade'), screens: ['market', 'auction', 'favour', 'vault'] },
  {
    label: tr('Research and puzzles'),
    screens: ['manual', 'research', 'recipeLibrary', 'compendium', 'library', 'formationPuzzle'],
  },
];

function activityRows(year: MetricYear) {
  const stats = year.totals;
  const groups = new Map<string, number>();
  for (const [key, value] of Object.entries(stats)) {
    const separator = key.indexOf('/');
    const group = separator < 0 ? key : key.slice(0, separator);
    groups.set(group, (groups.get(group) ?? 0) + value);
  }
  function fact(key: string, single: TranslatableString, plural: TranslatableString) {
    const count = groups.get(key) ?? 0;
    return count > 0 ? t(count === 1 ? single : plural, { count }) : undefined;
  }
  const facts = [
    [
      fact('battlesFought', tr('You fought one battle.'), tr('You fought {count} battles.')),
      fact(
        'tacticalVictories',
        tr('You won one tactical battle.'),
        tr('You won {count} tactical battles.'),
      ),
    ],
    [
      fact('itemsCrafted', tr('You crafted one item.'), tr('You crafted {count} items.')),
      fact(
        'furnaceTrialsCleared',
        tr('You cleared one Furnace trial.'),
        tr('You cleared {count} Furnace trials.'),
      ) ??
        fact(
          'herbsHarvested',
          tr('You harvested one item from your garden.'),
          tr('You harvested {count} items from your garden.'),
        ),
    ],
    [
      fact(
        'majorBreakthroughs',
        tr('You broke into a new realm.'),
        tr('You made {count} major breakthroughs.'),
      ),
      fact(
        'lifeformsFullyDeveloped',
        tr('You fully developed one lifeform.'),
        tr('You fully developed {count} lifeforms.'),
      ),
    ],
    [
      fact(
        'expeditionsCompleted',
        tr('You finished one expedition.'),
        tr('You finished {count} expeditions.'),
      ),
      fact(
        'mineNodesExplored',
        tr('You explored one new mine node.'),
        tr('You explored {count} new mine nodes.'),
      ),
    ],
    [
      fact(
        'questsCompleted',
        tr('You completed one quest.'),
        tr('You completed {count} quests.'),
      ) ??
        fact(
          'missionsHandedIn',
          tr('You handed in one mission.'),
          tr('You handed in {count} missions.'),
        ),
      fact(
        'giftsGiven',
        tr('You gave a companion one gift.'),
        tr('You gave companions {count} gifts.'),
      ),
    ],
    [
      fact(
        'marketItemsSold',
        tr('You sold one item at a market.'),
        tr('You sold {count} items at markets.'),
      ),
      fact('auctionLotsWon', tr('You won one auction lot.'), tr('You won {count} auction lots.')),
    ],
    [
      fact(
        'researchRecipesDiscovered',
        tr('You discovered one recipe through research.'),
        tr('You discovered {count} recipes through research.'),
      ),
      fact(
        'formationPuzzleOutcomes',
        tr('You finished one formation puzzle attempt.'),
        tr('You finished {count} formation puzzle attempts.'),
      ),
    ],
  ];
  return activities
    .map(({ label, screens }, index) => ({
      label,
      time: screens.reduce((sum, screen) => sum + (stats['screenMs/' + screen] ?? 0), 0),
      facts: facts[index].filter((value) => value !== undefined),
    }))
    .filter(({ time, facts }) => time > 0 || facts.length > 0)
    .sort((left, right) => right.time - left.time);
}

export function WrappedPlayHighlights({ year }: { year: MetricYear }) {
  const [featured, ...other] = activityRows(year);
  const highlights = other.filter(({ facts }) => facts.length > 0);
  return (
    <section className="wrapped-chapter wrapped-chapter-cover" aria-label={t('What you played')}>
      <div className="wrapped-chapter-copy">
        <h2>{t('What you played')}</h2>
        {featured && (
          <div className="wrapped-play-lead">
            {featured.time > 0 && <span>{t('Most time spent on')}</span>}
            <strong>{t(featured.label)}</strong>
            {featured.facts.map((fact) => (
              <p key={fact}>{fact}</p>
            ))}
          </div>
        )}
      </div>
      {highlights.length > 0 && (
        <dl className="wrapped-activity-notes">
          {highlights.map(({ label, facts }) => (
            <div key={label.key}>
              <dt>{t(label)}</dt>
              <dd>{facts[0]}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
