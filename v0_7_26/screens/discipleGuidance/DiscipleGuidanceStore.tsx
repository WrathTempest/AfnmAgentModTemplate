import { ScrollableTabs } from '../../components/mui/ScrollableTabs';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { TechniqueAvatar } from '../../components/game/techniques/TechniqueAvatar';
import ItemComponent from '../../components/game/ItemComponent';
import { getTechniqueTypes } from '../../util/techniqueTypes';
import { getIconStroke } from '../../util/getIconStroke';
import { getSeparatorBackground } from '../../util/getSeparatorBackground';
import { Box, Divider, InputAdornment, Tab, TextField, Typography } from '@mui/material';
import { Search, Sell, Undo } from '@mui/icons-material';
import { useMemo, useState } from 'react';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { TechniqueTooltip } from '../../components/tooltip/TechniqueTooltip';
import { techniqueMap } from '../../data/techniques/techniques';
import { itemMap } from '../../data/items/items';
import type { SectDisciple } from '../../types/sect';
import type { StoredStyle } from '../../types/entity';
import { itemKinds, itemKindPluralToName, itemKindToName, type ItemKind } from '../../types/item';
import { elementToName, techniqueElements, type TechniqueElement } from '../../types/element';
import { realms, realmToName, type Realm } from '../../types/realm';
import { createPlayerCombatEntity } from '../../util/createPlayerCombatEntity';
import { createPlayerCraftingEntity } from '../../util/createPlayerCraftingEntity';
import { getFullItem } from '../../util/getFullItem';
import { t } from '../../util/translation';
import { makeGuidanceBreakthrough, makeGuidanceFighter } from './guidanceData';
import {
  buyGuidanceOffer,
  guidanceAllowance,
  guidanceOffers,
  guidancePurchaseInUse,
  refundGuidancePurchase,
  remainingFavour,
  type GuidanceOffer,
} from './guidanceStore';

type Profile = NonNullable<SectDisciple['guidance']>;
type Category = TechniqueElement | ItemKind | 'all';
interface StoreProps {
  disciple: SectDisciple;
  profile: Profile;
  styles: StoredStyle[];
  onChange: (profile: Profile) => void;
}

export function DiscipleGuidanceStore(props: StoreProps) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <GameButton
        sx={{ mt: 0.75, py: 0, fontSize: '95%' }}
        startIcon={<FavourIcon />}
        onClick={() => setOpen(true)}
      >
        {t('Store · {amount} favour', { amount: remainingFavour(props.profile) })}
      </GameButton>
      {open && <StoreDialog {...props} onClose={() => setOpen(false)} />}
    </>
  );
}

function FavourIcon() {
  return (
    <Sell
      fontSize="small"
      sx={(theme) => ({ color: 'gold', stroke: getIconStroke(theme), strokeWidth: '1px' })}
    />
  );
}

function offerName({ kind, name }: GuidanceOffer) {
  const definition = kind === 'technique' ? techniqueMap[name] : itemMap[name];
  return t(definition.displayName ?? name);
}

function offerCategory(offer: GuidanceOffer) {
  if (offer.kind === 'equipment') return t(itemKindToName[itemMap[offer.name].kind]);
  return getTechniqueTypes(techniqueMap[offer.name])
    .map((school) => t(elementToName[school], {}, 'element'))
    .join(' / ');
}

function offerCategories(offer: GuidanceOffer): Category[] {
  return offer.kind === 'technique'
    ? getTechniqueTypes(techniqueMap[offer.name])
    : [itemMap[offer.name].kind];
}

function groupOffers(stock: GuidanceOffer[], query: string, realm: Realm) {
  const search = query.trim().toLocaleLowerCase();
  const groups = new Map<Realm, GuidanceOffer[]>();
  for (const offer of stock) {
    const group = offer.kind === 'technique' ? techniqueMap[offer.name].realm : realm;
    if (!group) continue;
    if (
      search &&
      ![offerName(offer), t(realmToName[group]), offerCategory(offer)].some((value) =>
        value.toLocaleLowerCase().includes(search),
      )
    )
      continue;
    const entries = groups.get(group) ?? [];
    entries.push(offer);
    groups.set(group, entries);
  }
  return groups;
}

function StoreDialog({
  disciple,
  profile,
  styles,
  onChange,
  onClose,
}: StoreProps & { onClose: () => void }) {
  const [tab, setTab] = useState<GuidanceOffer['kind']>('technique');
  const [filters, setFilters] = useState<Record<GuidanceOffer['kind'], Category>>({
    technique: 'all',
    equipment: 'all',
  });
  const [query, setQuery] = useState('');
  const offers = useMemo(() => guidanceOffers(disciple, profile), [disciple, profile]);
  const { player, entity, breakthrough } = useMemo(() => {
    const player = makeGuidanceFighter(disciple, profile);
    const breakthrough = makeGuidanceBreakthrough(disciple, profile);
    return { player, breakthrough, entity: createPlayerCombatEntity(player, breakthrough) };
  }, [disciple, profile]);
  const balance = remainingFavour(profile);

  const stock = useMemo(() => offers.filter((offer) => offer.kind === tab), [offers, tab]);
  const available = useMemo(() => new Set(stock.flatMap(offerCategories)), [stock]);
  const category = available.has(filters[tab]) ? filters[tab] : 'all';
  const groups = useMemo(() => {
    const matches =
      category === 'all'
        ? stock
        : stock.filter((offer) => offerCategories(offer).includes(category));
    return groupOffers(matches, query, disciple.realm);
  }, [stock, category, query, disciple.realm]);
  const purchases = profile.favourPurchases ?? [];
  const preview = (offer: GuidanceOffer, compact = false) => {
    const technique = offer.kind === 'technique' ? techniqueMap[offer.name] : undefined;
    return (
      <GameTooltip
        provider={() =>
          technique ? (
            <TechniqueTooltip technique={technique} entity={entity} opponent={undefined} />
          ) : (
            <ItemTooltip
              item={getFullItem({ name: offer.name })}
              equipped={undefined}
              entity={entity}
              craftingEntity={createPlayerCraftingEntity(player, breakthrough)}
              player={player}
            />
          )
        }
      >
        <Box data-controller-item-tooltip sx={{ display: 'flex', justifyContent: 'center' }}>
          {technique ? (
            <TechniqueAvatar
              technique={technique}
              entity={entity}
              size={compact ? 'small' : 'large'}
              showStanceRestriction={!compact}
            />
          ) : (
            <ItemComponent
              item={getFullItem({ name: offer.name })}
              equipped={false}
              size={compact ? '32px' : '64px'}
            />
          )}
        </Box>
      </GameTooltip>
    );
  };
  return (
    <GameDialog
      id="disciple-guidance-store"
      title={t('Disciple Store')}
      width="lg"
      showBackdrop
      onClose={onClose}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          minHeight: 0,
          mt: 3,
          mb: 2,
          mx: 1,
          flex: 1,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mr: 3, flexWrap: 'wrap' }}>
          <ScrollableTabs
            value={tab}
            variant="fullWidth"
            textColor="secondary"
            indicatorColor="secondary"
            onChange={(_, value: GuidanceOffer['kind']) => {
              setTab(value);
              setQuery('');
            }}
            sx={{
              flex: '1 1 260px',
              minWidth: 0,
              '& .MuiTab-root': { fontSize: '115%', fontWeight: 600 },
            }}
          >
            <Tab value="technique" label={t('Techniques', {}, 'techniques')} />
            <Tab value="equipment" label={t('Equipment')} />
          </ScrollableTabs>
          <TextField
            color="secondary"
            size="small"
            placeholder={t('Search')}
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            sx={{ width: 220, maxWidth: '100%' }}
            slotProps={{
              input: {
                startAdornment: (
                  <InputAdornment position="start">
                    <Search fontSize="small" />
                  </InputAdornment>
                ),
              },
            }}
          />
        </Box>
        <ScrollableTabs
          controllerButtons="triggers"
          aria-label={tab === 'technique' ? t('School') : t('Equipment Type')}
          value={category}
          onChange={(_, value: Category) =>
            setFilters((previous) => ({ ...previous, [tab]: value }))
          }
          variant="scrollable"
          scrollButtons="auto"
          textColor="secondary"
          indicatorColor="secondary"
          sx={{ mb: 1, flexShrink: 0 }}
        >
          <Tab value="all" label={t('All')} />
          {tab === 'technique'
            ? techniqueElements
                .filter((school) => school !== 'none' && available.has(school))
                .map((school) => (
                  <Tab
                    key={school}
                    value={school}
                    label={t(elementToName[school], {}, 'element')}
                  />
                ))
            : itemKinds
                .filter((kind) => available.has(kind))
                .map((kind) => (
                  <Tab
                    key={kind}
                    value={kind}
                    label={t(itemKindPluralToName[kind], {}, 'itemKindPlural')}
                  />
                ))}
        </ScrollableTabs>
        <Box
          sx={{
            display: 'flex',
            flex: 1,
            minHeight: 0,
            gap: 2,
            flexDirection: { xs: 'column', md: 'row' },
          }}
        >
          <Box
            key={tab + category + query}
            data-controller-region="shop-stock"
            sx={{ overflowY: 'auto', flex: 1, minWidth: 0, pr: 1 }}
          >
            {!groups.size && (
              <Typography align="center" sx={{ mt: 4 }}>
                {t('No matching offers.')}
              </Typography>
            )}
            {[...realms].reverse().map((group) => {
              const entries = groups.get(group);
              if (!entries) return null;
              return (
                <Box key={group} sx={{ mb: 2 }}>
                  <Box
                    sx={(theme) => ({
                      display: 'flex',
                      alignItems: 'center',
                      background: getSeparatorBackground(theme),
                      mb: 1,
                    })}
                  >
                    <Divider sx={{ flex: 1, mx: 2 }} />
                    <Typography sx={{ opacity: 0.85 }}>{t(realmToName[group])}</Typography>
                    <Divider sx={{ flex: 1, mx: 2 }} />
                  </Box>
                  <Box
                    sx={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 145px),1fr))',
                      gap: 1,
                    }}
                  >
                    {entries.map((offer) => (
                      <Box
                        key={offer.name}
                        data-controller-item
                        data-controller-focusable
                        tabIndex={-1}
                        data-controller-key={offer.kind + offer.name}
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          background: 'rgba(0,0,0,0.1)',
                          pt: 1.5,
                          pb: 1,
                          px: 0.5,
                        }}
                      >
                        {preview(offer)}
                        <Typography
                          align="center"
                          sx={{
                            mt: 1,
                            lineHeight: 1.25,
                            flex: 1,
                            overflowWrap: 'anywhere',
                          }}
                        >
                          {offerName(offer)}
                        </Typography>
                        <Typography
                          align="center"
                          sx={{ fontSize: '85%', opacity: 0.75, mt: 'auto' }}
                        >
                          {offerCategory(offer)}
                        </Typography>
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 0.5,
                            mb: 0.5,
                          }}
                        >
                          <FavourIcon />
                          {offer.cost}
                        </Box>
                        <GameButton
                          data-controller-primary
                          sx={{ py: 0, fontSize: '100%' }}
                          disabled={offer.cost > balance}
                          aria-label={t('Buy {name}', { name: offerName(offer) })}
                          onClick={() => onChange(buyGuidanceOffer(disciple, profile, offer))}
                        >
                          {t('Buy')}
                        </GameButton>
                      </Box>
                    ))}
                  </Box>
                </Box>
              );
            })}
          </Box>
          <Box
            data-controller-region="shop-cart"
            sx={{
              width: { md: 230 },
              maxHeight: { xs: '35%', md: '100%' },
              borderLeft: { md: 1 },
              borderColor: { md: 'divider' },
              pl: 2,
              overflowY: 'auto',
            }}
          >
            <Typography sx={{ fontWeight: 600, fontSize: '120%' }}>
              {disciple.forename} {disciple.surname}
            </Typography>
            <Box aria-live="polite" sx={{ display: 'flex', alignItems: 'center', gap: 1, my: 1 }}>
              <FavourIcon />
              <Typography>
                {t('{remaining} / {total} favour', {
                  remaining: balance,
                  total: guidanceAllowance,
                })}
              </Typography>
            </Box>
            <Box sx={{ my: 2 }}>
              <Divider />
            </Box>
            <Typography sx={{ fontWeight: 600, mb: 1 }}>{t('Purchases')}</Typography>
            {!purchases.length && (
              <Typography sx={{ opacity: 0.7 }}>{t('No purchases yet.')}</Typography>
            )}
            {purchases.map((offer) => {
              const inUse = guidancePurchaseInUse(profile, styles, offer);
              return (
                <Box
                  key={offer.kind + offer.name}
                  sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}
                >
                  {preview(offer, true)}
                  <Box sx={{ flex: 1, minWidth: 0, overflowWrap: 'anywhere' }}>
                    <Typography>{offerName(offer)}</Typography>
                    <Typography sx={{ opacity: 0.8, fontSize: '90%' }}>
                      {inUse ? t('In Use') : t('{amount} favour', { amount: offer.cost })}
                    </Typography>
                  </Box>
                  <GameIconButton
                    disabled={inUse}
                    sx={{ width: 32, height: 32 }}
                    aria-label={t('Refund {name}', { name: offerName(offer) })}
                    tooltip={
                      inUse
                        ? t(
                            'Unequip this item or remove this technique from all styles to refund it.',
                          )
                        : t('Refund {amount} favour', { amount: offer.cost })
                    }
                    onClick={() => onChange(refundGuidancePurchase(profile, styles, offer))}
                  >
                    <Undo />
                  </GameIconButton>
                </Box>
              );
            })}
          </Box>
        </Box>
      </Box>
    </GameDialog>
  );
}
