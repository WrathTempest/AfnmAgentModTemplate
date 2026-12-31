import { WrappedPlayHighlights } from './WrappedPlayHighlights';
import {
  WrappedCombatGraphic,
  WrappedItemGraphic,
  WrappedMineGraphic,
  WrappedRealmGraphic,
} from './WrappedStoryGraphics';
import { useEffect, useRef, type ReactNode } from 'react';
import type { MetricYear } from '../../util/playerMetrics';
import { t, trPlural } from '../../util/translation';

interface Chapter {
  id: string;
  label: string;
  title: string;
  description?: string;
  figure?: string;
  graphic: ReactNode;
}

export function WrappedChapters({
  year,
  breakthroughs,
  crafted,
  mineNodes,
}: {
  year: MetricYear;
  breakthroughs: number;
  crafted: number;
  mineNodes: number;
}) {
  const page = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!page.current || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.setAttribute('data-revealed', '');
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.18 },
    );
    for (const section of page.current.querySelectorAll('.wrapped-chapter'))
      observer.observe(section);
    return () => observer.disconnect();
  }, []);
  const hit = year.records.biggestHit ?? 0;
  const battles = year.totals.battlesFought ?? 0;
  const haul = year.records.largestPersonalExpeditionHaul ?? 0;
  const harvest = year.records.mostHerbsInOneHarvest ?? 0;
  const chapters: Chapter[] = [];

  if (hit || battles) {
    chapters.push({
      id: 'combat',
      label: t('Combat', undefined, 'screenLabel'),
      title: t('Combat', undefined, 'screenLabel'),
      graphic: <WrappedCombatGraphic year={year} />,
    });
  }
  if (breakthroughs) {
    chapters.push({
      id: 'cultivation',
      label: t('Cultivation', undefined, 'screenLabel'),
      title: t(
        trPlural(
          'count',
          'You broke into a new realm',
          'You broke into a new realm {count} times',
          { count: breakthroughs },
        ),
      ),
      graphic: <WrappedRealmGraphic year={year} />,
    });
  }
  if (haul || mineNodes) {
    chapters.push({
      id: 'exploration',
      label: t('Exploration'),
      title: haul
        ? t(
            trPlural('count', 'You brought home one item', 'You brought home {count} items', {
              count: haul,
            }),
          )
        : t(
            trPlural(
              'count',
              'You explored a new mine node',
              'You explored {count} new mine nodes',
              { count: mineNodes },
            ),
          ),
      description: haul ? t('That was your biggest haul from a single expedition.') : undefined,
      graphic: Object.keys(year.totals).some((key) => key.startsWith('expeditionLootClaimed/')) ? (
        <WrappedItemGraphic
          year={year}
          group="expeditionLootClaimed"
          heading={t('Most recovered from expeditions')}
        />
      ) : (
        <WrappedMineGraphic year={year} />
      ),
    });
  }
  if (crafted || harvest) {
    chapters.push({
      id: 'workshop',
      label: t('Workshop', undefined, 'wrapped'),
      title: crafted ? t('Items crafted') : t('Items in your biggest harvest'),
      figure: (crafted || harvest).toLocaleString(),
      graphic: (
        <WrappedItemGraphic
          year={year}
          group={crafted ? 'itemsCrafted' : 'herbsHarvested'}
          heading={crafted ? t('Most crafted') : t('Most harvested')}
        />
      ),
    });
  }
  const supporting = chapters.filter(({ id }) => id === 'cultivation' || id === 'exploration');
  const featured = chapters.filter(({ id }) => id === 'combat' || id === 'workshop');

  const renderChapter = ({ id, label, title, description, figure, graphic }: Chapter) => (
    <section key={id} className={`wrapped-chapter wrapped-chapter-${id}`} aria-label={label}>
      {id !== 'combat' && (
        <div className="wrapped-chapter-copy">
          <h2>
            {figure && (
              <>
                <strong className="wrapped-workshop-count">{figure}</strong>{' '}
              </>
            )}
            {title}
          </h2>
          {description && <p>{description}</p>}
        </div>
      )}
      {graphic}
    </section>
  );

  return (
    <div className="wrapped-chapters" ref={page}>
      <WrappedPlayHighlights year={year} />
      {featured.map(renderChapter)}
      {supporting.length > 0 && (
        <div className="wrapped-supporting">{supporting.map(renderChapter)}</div>
      )}
    </div>
  );
}
