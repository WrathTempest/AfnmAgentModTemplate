import { useState } from 'react';
import { itemMap } from '../../data/items/items';
import { getMineConfig } from '../../data/mine/mineConfigs';
import { techniqueMap } from '../../data/techniques/techniques';
import { realms, realmToName } from '../../types/realm';
import type { MetricYear } from '../../util/playerMetrics';
import { t, trPlural } from '../../util/translation';

type Value = readonly [id: string, value: number];

function leading(values: Record<string, number>, group: string) {
  const prefix = group + '/';
  return Object.entries(values)
    .filter(([key, amount]) => key.startsWith(prefix) && amount > 0)
    .sort(([, left], [, right]) => right - left)
    .slice(0, 3)
    .map(([key, value]): Value => [key.slice(prefix.length), value]);
}

export function WrappedCombatGraphic({ year }: { year: MetricYear }) {
  const [index, select] = useState(0);
  const hits = leading(year.records, 'biggestTechniqueHit');
  const ranked = hits.length ? hits : leading(year.totals, 'techniquesUsed');
  const picked = ranked[index];
  const id = picked?.[0];
  const chosen = id ? techniqueMap[id] : undefined;
  const name = id ? t(chosen?.displayName ?? id) : undefined;
  const best = year.records.biggestHit ?? 0;
  const battles = year.totals.battlesFought ?? 0;
  const hit = hits.length ? picked[1] : best;
  const value = (hit || picked?.[1] || battles).toLocaleString();
  const unassignedHit = hit > 0 && !hits.length;
  const unit = hit ? t('Damage in one hit') : picked ? t('Uses') : t('Battles fought');
  const uses = id ? year.totals['techniquesUsed/' + id] : undefined;
  return (
    <div className="wrapped-combat-graphic">
      <div className="wrapped-combat-effect" aria-hidden="true">
        <i />
        <i />
        <i />
        {chosen?.icon && <img key={id} src={chosen.icon} alt="" />}
      </div>
      <div className="wrapped-combat-copy">
        <div className="wrapped-combat-lead" aria-live="polite">
          <h2>
            <span>{value}</span> {unit}
          </h2>
          {name && !unassignedHit && <p className="wrapped-technique-name">{name}</p>}
          {name && unassignedHit && !!uses && (
            <p>
              {t(
                trPlural(
                  'count',
                  '{technique} was used once.',
                  '{technique} was used {count} times.',
                  { technique: name, count: uses },
                ),
              )}
            </p>
          )}
          {hits.length > 0 && best > hits[0][1] && (
            <p>
              {t('Your hardest hit from any source dealt {damage} damage.', {
                damage: best.toLocaleString(),
              })}
            </p>
          )}
          {hits.length > 0 && !!uses && (
            <p>
              {t(
                trPlural('count', 'Used once', 'Used {count} times', {
                  count: uses,
                }),
              )}
            </p>
          )}
        </div>
        {ranked.length > 0 && (
          <div
            className="wrapped-combat-ranking"
            role="group"
            aria-label={hits.length ? t('Technique damage records') : t('Most-used techniques')}
          >
            {ranked.map(([key, amount], row) => {
              const technique = t(techniqueMap[key]?.displayName ?? key);
              const total = amount.toLocaleString();
              return (
                <button
                  type="button"
                  key={key}
                  aria-label={t('{name}, {value}', { name: technique, value: total })}
                  aria-pressed={row === index}
                  onClick={() => select(row)}
                >
                  <span>{technique}</span>
                  <i aria-hidden="true">
                    <em style={{ width: (100 * amount) / ranked[0][1] + '%' }} />
                  </i>
                  <strong>{total}</strong>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function WrappedItemGraphic({
  year,
  group,
  heading,
}: {
  year: MetricYear;
  group: string;
  heading: string;
}) {
  const [index, select] = useState(0);
  const ranked = leading(year.totals, group);
  const picked = ranked[index];
  if (!picked) return null;
  const prefix = group + '/';
  const total = Object.entries(year.totals).reduce(
    (sum, [key, value]) => (key.startsWith(prefix) ? sum + value : sum),
    0,
  );
  const share = ((100 * picked[1]) / total).toLocaleString(undefined, { maximumFractionDigits: 1 });
  const note =
    group === 'itemsCrafted'
      ? t('{share}% of everything you crafted', { share })
      : group === 'expeditionLootClaimed'
        ? t('{share}% of the items you brought home', { share })
        : t('{share}% of everything you harvested', { share });
  return (
    <figure className="wrapped-items-graphic">
      <div className="wrapped-item-glyphs" aria-label={heading}>
        {ranked.map(([id, value], row) => {
          const item = itemMap[id];
          const name = t(item?.displayName ?? id);
          return (
            <button
              type="button"
              key={id}
              aria-label={t('{name}, {count}', { name, count: value })}
              aria-pressed={row === index}
              onClick={() => select(row)}
            >
              {item?.icon && <img src={item.icon} alt="" />}
              <span>
                <strong>{value.toLocaleString()}</strong>
                {name}
              </span>
            </button>
          );
        })}
      </div>
      <figcaption aria-live="polite">{note}</figcaption>
    </figure>
  );
}

export function WrappedRealmGraphic({ year }: { year: MetricYear }) {
  const actual = realms
    .map((realm) => ({
      realm,
      days: year.totals['realmDays/' + realm] ?? 0,
      advanced: year.totals['majorBreakthroughs/' + realm] ?? 0,
    }))
    .filter(({ days, advanced }) => days > 0 || advanced > 0);
  if (!actual.length) return null;
  const peak = Math.max(1, ...actual.map(({ days }) => days));
  return (
    <figure className="wrapped-realms-graphic">
      <figcaption>{t('In-game days by realm')}</figcaption>
      <ol>
        {actual.map(({ realm, days, advanced }) => (
          <li key={realm}>
            <span>{t(realmToName[realm])}</span>
            <div aria-hidden="true">
              <i style={{ width: (100 * days) / peak + '%' }} />
            </div>
            {days > 0 && <strong>{days.toLocaleString()}</strong>}
            {advanced > 0 && (
              <small>
                {t(
                  trPlural('count', 'One breakthrough', '{count} breakthroughs', {
                    count: advanced,
                  }),
                )}
              </small>
            )}
          </li>
        ))}
      </ol>
    </figure>
  );
}

export function WrappedMineGraphic({ year }: { year: MetricYear }) {
  const mines = leading(year.totals, 'mineNodesExplored');
  if (!mines.length) return null;
  return (
    <figure className="wrapped-mine-graphic">
      <figcaption>{t('New nodes in your busiest mines')}</figcaption>
      <ol>
        {mines.map(([mine, count]) => (
          <li key={mine}>
            <span>{t(getMineConfig(mine)?.locationName ?? mine)}</span>
            <strong>{count.toLocaleString()}</strong>
            <div aria-hidden="true">
              {Array.from({ length: 20 }, (_, index) => (
                <i
                  key={index}
                  data-reached={index < Math.ceil((20 * count) / mines[0][1]) ? '' : undefined}
                />
              ))}
            </div>
          </li>
        ))}
      </ol>
    </figure>
  );
}
