import { Box, Stack, Tab, Typography } from '@mui/material';
import { useState } from 'react';
import { FilteredTechniqueGrid } from '../../components/game/techniques/FilteredTechniqueGrid';
import { TechniqueAvatar } from '../../components/game/techniques/TechniqueAvatar';
import { GameButton } from '../../components/mui/GameButton';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { ScrollableTabs } from '../../components/mui/ScrollableTabs';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { getFullMasteryPool } from '../../data/techniques/mastery/mastery';
import { techniqueMap } from '../../data/techniques/techniques';
import type { CombatEntity } from '../../types/entity';
import { rarities, rarityToColour, rarityToNameOnly } from '../../types/rarity';
import { realms, realmToName } from '../../types/realm';
import type { KnownTechniqueMastery } from '../../types/technique';
import { getMasteryTooltipString } from '../../util/getMasteryTooltipString';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { isMasteryConditionMet } from '../../util/masteryUtils';
import { t } from '../../util/translation';
import type { BuilderProfile } from './styleBuilderData';

export function ProgenitorMasteries({
  profile,
  entity,
  onChange,
}: {
  profile: BuilderProfile;
  entity: CombatEntity;
  onChange: (profile: BuilderProfile) => void;
}) {
  const [selected, setSelected] = useState(
    () =>
      profile.style.stances.flatMap((stance) => stance.techniques).find(Boolean) ??
      profile.knownTechniques[0]?.name,
  );
  const [slot, setSlot] = useState(0);
  const known =
    profile.knownTechniques.find((entry) => entry.name === selected) ?? profile.knownTechniques[0];
  if (!known) return null;
  const actual = techniqueMap[known.name];
  const current = known.mastery ?? [];
  const availableSlots = realms.slice(
    1,
    Math.min(current.length + 2, realms.indexOf(profile.realm) + 1),
  );
  const index = Math.min(slot, availableSlots.length - 1);
  const pool = Object.entries(getFullMasteryPool(actual, availableSlots[index])).filter(
    ([, entry]) => isMasteryConditionMet(entry, profile.realm),
  );
  const variables = getVariablesFromEntity(entity).asRecord();
  const change = (choice?: KnownTechniqueMastery) => {
    const mastery = choice ? [...current] : current.slice(0, index);
    if (choice) mastery[index] = choice;
    onChange({
      ...profile,
      knownTechniques: profile.knownTechniques.map((entry) =>
        entry === known ? { ...known, mastery } : entry,
      ),
    });
  };

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: { xs: '1fr', sm: 'minmax(245px, 40%) minmax(0,1fr)' },
        gridTemplateRows: { xs: 'minmax(150px, 40%) minmax(0,1fr)', sm: 'minmax(0,1fr)' },
        minHeight: 0,
        flex: 1,
        gap: 2,
      }}
    >
      <Stack sx={{ minHeight: 0, minWidth: 0 }}>
        <FilteredTechniqueGrid
          knownTechniques={profile.knownTechniques}
          realm={profile.realm}
          stances={profile.style.stances}
          columns={4}
          controllerButtons="triggers"
          renderTechnique={(technique, _first, matches) => (
            <GameIconButton
              key={technique.name}
              aria-label={t(technique.name)}
              aria-pressed={technique.name === known.name}
              tooltip={t(technique.name)}
              onClick={() => {
                setSelected(technique.name);
                setSlot(0);
              }}
              sx={{
                width: 54,
                height: 54,
                m: 0.25,
                p: 0,
                opacity: matches ? 1 : 0.35,
                borderColor: technique.name === known.name ? '#edcf6d' : undefined,
              }}
            >
              <TechniqueAvatar
                technique={technique}
                entity={entity}
                showStanceRestriction
                size="medium"
              />
            </GameIconButton>
          )}
        />
      </Stack>
      <Stack spacing={1} sx={{ minHeight: 0, minWidth: 0 }}>
        <Stack direction="row" sx={{ alignItems: 'center' }} spacing={1}>
          <TechniqueAvatar technique={actual} entity={entity} size="medium" />
          <Typography variant="h6">{t(known.name)}</Typography>
        </Stack>
        <ScrollableTabs
          aria-label={t('Mastery slot')}
          value={index}
          onChange={(_, next: number) => setSlot(next)}
          variant="scrollable"
          textColor="secondary"
          indicatorColor="secondary"
        >
          {availableSlots.map((realm, i) => (
            <Tab key={realm} value={i} label={t(realmToName[realm])} />
          ))}
        </ScrollableTabs>
        <Stack
          key={known.name + index}
          spacing={1}
          sx={{ overflowY: 'auto', minHeight: 0, p: 0.5 }}
          role="group"
          aria-label={t('Mastery choices')}
        >
          {current[index] && (
            <GameButton onClick={() => change()}>
              {index + 1 < current.length
                ? t('Clear this and later masteries')
                : t('Clear mastery')}
            </GameButton>
          )}
          {rarities.map((tier) => {
            const options = pool.flatMap(([name, entry]) =>
              entry[tier] ? [{ name, mastery: entry[tier] }] : [],
            );
            if (!options.length) return null;
            return (
              <Stack key={tier} spacing={0.5}>
                <Typography sx={{ color: rarityToColour[tier] }}>
                  {t(rarityToNameOnly[tier])}
                </Typography>
                {options.map(({ name, mastery }) => {
                  const active = current[index]?.name === name && current[index]?.tier === tier;
                  return (
                    <GameButton
                      key={name}
                      selected={active}
                      aria-pressed={active}
                      onClick={() => change({ name, tier })}
                      sx={{
                        justifyContent: 'flex-start',
                        textAlign: 'left',
                        textTransform: 'none',
                      }}
                    >
                      <span>
                        {parseTooltipLine(
                          getMasteryTooltipString(mastery, {
                            entity,
                            variables,
                            parentTechnique: actual,
                          }),
                        )}
                      </span>
                    </GameButton>
                  );
                })}
              </Stack>
            );
          })}
        </Stack>
      </Stack>
    </Box>
  );
}
