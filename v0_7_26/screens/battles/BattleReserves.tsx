import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { battleTutorialTargets } from '../../data/tutorial/sectBattleTutorial';
import { useContext, useId, useRef, useState } from 'react';
import { ControllerContext } from '../../components/controller/ControllerContext';
import type { RefObject } from 'react';
import { Tune } from '@mui/icons-material';
import {
  Avatar,
  Box,
  Checkbox,
  MenuItem,
  Popover,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { GameButton } from '../../components/mui/GameButton';
import { GameIconButton } from '../../components/mui/GameIconButton';
import { ResponsiveTypography } from '../../components/mui/ResponsiveTypography';
import { RealmGroupHeader } from '../../components/game/RealmGroupHeader';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { battleBuildName } from '../../battle/formationRoster';
import { battleSchools, battleSchoolLabels } from '../../battle/content';
import type { BattleRosterGroup } from '../../battle/formationRoster';
import {
  roleSymbols,
  roleLabels,
  roleIconOutline,
  schoolBackgrounds,
  schoolBadges,
} from '../../battle/renderer';
import type { BattleRole, BattleSchool } from '../../types/battleArt';
import type { Realm } from '../../types/realm';
import { realms, realmToName } from '../../types/realm';
import { t } from '../../util/translation';
import { matchesFilter } from '../../util/fuzzyMatch';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import type { PreparationBattlefieldHandle } from './Battlefield';

const schoolOptions: (BattleSchool | 'none')[] = [...battleSchools, 'none'];
export const BATTLE_RESERVES_WIDTH = 368;
const roleOptions: BattleRole[] = ['striker', 'protector', 'controller', 'enhancer', 'summoner'];

function ReserveCard({
  group,
  selected,
  battlefield,
  onSelect,
}: {
  group: BattleRosterGroup;
  selected?: string;
  battlefield: RefObject<PreparationBattlefieldHandle | null>;
  onSelect: (id: string) => void;
}) {
  const drag = useRef<{ id: string; x: number; y: number; moved: boolean } | undefined>(undefined);
  const suppressClick = useRef(false);
  const controller = useContext(ControllerContext);
  const [hovered, setHovered] = useState(false);
  const [dragging, setDragging] = useState(false);
  const entry = group.reserves[0] ?? group.deployed[0] ?? group.members[0];
  const portraits = group.reserves.length ? group.reserves.slice(0, 9) : [entry];
  const portraitRows = Math.ceil(portraits.length / 3);
  const active = group.members.some((member) => member.id === selected);
  return (
    <TutorialWrapper elementId={battleTutorialTargets.player} enabled={entry.source === 'player'}>
      <div style={{ minWidth: 0 }}>
        <GameTooltip
          placement="avoid"
          disabled={dragging}
          provider={() => (
            <GameTooltipBox>
              <Box sx={{ display: 'flex', mb: 1 }}>
                <Avatar
                  src={entry.unit.arts.martial.icon}
                  sx={{
                    width: 48,
                    height: 48,
                    mr: 1,
                    alignSelf: 'center',
                    border: '1px outset gold',
                  }}
                />
                <Typography sx={{ fontSize: '200%', fontWeight: 600 }}>
                  {battleBuildName(entry)}
                </Typography>
              </Box>
              <TooltipLine>{t(realmToName[entry.unit.realm])}</TooltipLine>
              <TooltipLine>
                {t('{owned} owned, {deployed} deployed, {available} available', {
                  owned: group.members.length,
                  deployed: group.deployed.length,
                  available: group.reserves.length,
                })}
              </TooltipLine>
              <TooltipLine>
                {t(
                  group.reserves.length
                    ? 'Click to inspect, then click the battlefield to deploy, or drag onto it'
                    : 'No available copies',
                )}
              </TooltipLine>
              <Typography sx={{ mt: 1 }}>{t(roleLabels[entry.unit.arts.martial.role])}</Typography>
            </GameTooltipBox>
          )}
        >
          <GameButton
            data-battle-reserve
            data-controller-default={entry.source === 'player' ? 'true' : undefined}
            data-controller-confirm-label={t('Place unit')}
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              gap: '3px',
              width: '100%',
              minWidth: '0',
              height: '100%',
              padding: '4px',
              border: '0',
              borderRadius: '4px',
              background: active ? '#c19a3926' : hovered ? '#c19a3918' : 'transparent',
              boxShadow: active ? 'inset 0 0 0 1px #d4b16080' : 'none',
              textAlign: 'center',
              textTransform: 'none',
              cursor: group.reserves.length ? 'grab' : 'pointer',
              opacity: group.reserves.length ? 1 : 0.45,
              touchAction: 'none',
              userSelect: 'none',
              transition: 'background-color 0.15s, box-shadow 0.15s',
            }}
            selected={active}
            sx={{
              fontSize: '110%',
              '&&::before, &&::after, && > span[aria-hidden="true"]': { display: 'none' },
            }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            aria-label={`${battleBuildName(entry)}, ${t('{amount} available', { amount: group.reserves.length })}`}
            aria-pressed={active}
            onPointerDown={(event) => {
              if (event.button !== 0 || !group.reserves.length) return;
              suppressClick.current = false;
              drag.current = { id: entry.id, x: event.clientX, y: event.clientY, moved: false };
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              const pending = drag.current;
              if (!pending) return;
              pending.moved ||=
                Math.hypot(event.clientX - pending.x, event.clientY - pending.y) > 5;
              if (pending.moved) {
                setDragging(true);
                battlefield.current?.previewPlacement(pending.id, event.clientX, event.clientY);
              }
            }}
            onPointerUp={(event) => {
              if (drag.current?.moved) {
                suppressClick.current = true;
                battlefield.current?.finishPlacement(drag.current.id, event.clientX, event.clientY);
              }
              drag.current = undefined;
              setDragging(false);
            }}
            onPointerCancel={() => {
              drag.current = undefined;
              setDragging(false);
              battlefield.current?.cancelPlacement();
            }}
            onLostPointerCapture={() => {
              if (!drag.current) return;
              drag.current = undefined;
              setDragging(false);
              battlefield.current?.cancelPlacement();
            }}
            onClick={() => {
              if (suppressClick.current) {
                suppressClick.current = false;
                return;
              }
              onSelect(entry.id);
              if (controller.active) battlefield.current?.beginControllerPlacement(entry.id);
            }}
          >
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: '100px',
                flexShrink: '0',
                pointerEvents: 'none',
                opacity: group.reserves.length ? 1 : 0.45,
              }}
            >
              {portraits.map((member, index) => {
                const row = Math.floor(index / 3);
                const columns = Math.min(3, portraits.length - row * 3);
                return (
                  <img
                    key={member.id}
                    decoding="async"
                    src={member.unit.image.idle}
                    alt=""
                    draggable={false}
                    style={{
                      position: 'absolute',
                      width: '92px',
                      height: '92px',
                      transform: 'translateX(-50%)',
                      objectFit: 'contain',
                      left: `calc(50% + ${((index % 3) - (columns - 1) / 2) * 28}px)`,
                      bottom: 4 + (portraitRows - row - 1) * 3,
                      zIndex: index,
                    }}
                  />
                );
              })}
              <span
                style={{
                  position: 'absolute',
                  zIndex: '9',
                  top: '75%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',
                  width: '50px',
                  height: '50px',
                  borderRadius: '50%',
                  padding: '3px',
                  background: schoolBackgrounds[entry.unit.arts.martial.school],
                }}
              >
                <img
                  src={roleSymbols[entry.unit.arts.martial.role]}
                  style={{ width: '100%', height: '100%', filter: roleIconOutline }}
                  alt=""
                  draggable={false}
                />
                <img
                  style={{
                    position: 'absolute',
                    width: '54px',
                    height: '54px',
                    left: '-2px',
                    top: '-2px',
                  }}
                  src={schoolBadges[entry.unit.arts.martial.school]}
                  alt=""
                  draggable={false}
                />
                {group.reserves.length > 1 && (
                  <span
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      right: '-10px',
                      bottom: '-6px',
                      zIndex: '1',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      minWidth: '20px',
                      height: '20px',
                      paddingInline: '4px',
                      border: '1px solid #b18b43',
                      borderRadius: '10px',
                      background: '#191a13',
                      boxShadow: '0 1px 3px #0009',
                      fontSize: '80%',
                      fontWeight: '700',
                      lineHeight: '1',
                      color: '#f4d48b',
                      fontVariantNumeric: 'tabular-nums',
                    }}
                  >
                    {group.reserves.length}
                  </span>
                )}
              </span>
            </div>
            <div
              style={{
                position: 'relative',
                width: '100%',
                height: '18px',
                marginTop: '6px',
                flexShrink: '0',
                minWidth: '0',
                fontSize: '100%',
                lineHeight: '20px',
                color: '#f4e4bc',
              }}
            >
              <ResponsiveTypography
                component="strong"
                fontSize="100%"
                sx={{
                  fontWeight: 700,
                  lineHeight: '20px',
                  whiteSpace: 'nowrap',
                  textAlign: 'center',
                }}
              >
                {battleBuildName(entry)}
              </ResponsiveTypography>
            </div>
          </GameButton>
        </GameTooltip>
      </div>
    </TutorialWrapper>
  );
}

export function BattleReserves({
  groups,
  deploymentFull,
  selected,
  battlefield,
  onSelect,
  onClear,
  onAutoPlace,
}: {
  groups: BattleRosterGroup[];
  deploymentFull: boolean;
  selected?: string;
  battlefield: RefObject<PreparationBattlefieldHandle | null>;
  onSelect: (id: string) => void;
  onClear: () => void;
  onAutoPlace: () => void;
}) {
  const [filter, setFilter] = useState('');
  const playSfx = usePlaySfx();
  const [selectedSchools, setSelectedSchools] = useState<(BattleSchool | 'none')[]>([]);
  const [selectedRoles, setSelectedRoles] = useState<BattleRole[]>([]);
  const [selectedRealms, setSelectedRealms] = useState<Realm[]>([]);
  const [filtersAnchor, setFiltersAnchor] = useState<HTMLButtonElement | null>(null);
  const filtersId = useId();
  const hasAdvancedFilters =
    selectedSchools.length > 0 || selectedRoles.length > 0 || selectedRealms.length > 0;
  const query = filter.trim().toLowerCase();
  const visible = groups.filter((group) => {
    if (group.reserves.length === 0) return false;
    const entry = group.members[0];
    if (
      (selectedSchools.length > 0 &&
        !selectedSchools.includes(entry.unit.primarySchool) &&
        (!entry.unit.secondarySchool || !selectedSchools.includes(entry.unit.secondarySchool))) ||
      (selectedRoles.length > 0 && !selectedRoles.includes(entry.unit.arts.martial.role)) ||
      (selectedRealms.length > 0 && !selectedRealms.includes(entry.unit.realm))
    ) {
      return false;
    }
    if (!query) return true;
    const searchText = [
      battleBuildName(entry),
      t(roleLabels[entry.unit.arts.martial.role]),
      t(battleSchoolLabels[entry.unit.primarySchool]),
      entry.unit.secondarySchool ? t(battleSchoolLabels[entry.unit.secondarySchool]) : '',
      t(realmToName[entry.unit.realm]),
      ...group.members.map((member) => t(member.unit.displayName ?? member.unit.name)),
    ]
      .join(' ')
      .toLowerCase();
    return matchesFilter(searchText, query);
  });
  const realmGroups = [...realms]
    .reverse()
    .map((realm) => ({
      realm,
      groups: visible.filter((group) => group.members[0].unit.realm === realm),
    }))
    .filter((group) => group.groups.length > 0);
  return (
    <nav
      data-battle-reserves
      data-controller-region="battle-reserves"
      style={{
        position: 'absolute',
        left: '0',
        top: '0',
        bottom: '0',
        width: `${BATTLE_RESERVES_WIDTH}px`,
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        padding: '10px 8px 12px',
        background: 'linear-gradient(90deg, #12130ff7, #12130feb)',
        borderRight: '1px solid #d3b15f30',
        boxShadow: '12px 0 24px #0003',
      }}
      aria-label={t('Available builds')}
    >
      <div
        style={{
          flexShrink: '0',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          padding: '0',
        }}
      >
        <TextField
          style={{ flex: '1', minWidth: '0' }}
          size="small"
          color="secondary"
          fullWidth
          placeholder={t('Filter units')}
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
          slotProps={{
            htmlInput: { 'aria-label': t('Filter units') },
            input: {
              style: { background: '#05070670', borderRadius: '4px', fontSize: '93.33%' },
              slotProps: { notchedOutline: { style: { borderColor: '#ddc99938' } } },
            },
          }}
        />
        <GameIconButton
          style={{ width: '40px', height: '40px', minWidth: '40px', padding: '7px' }}
          tooltip={t('Advanced unit filters')}
          aria-label={t('Advanced unit filters')}
          aria-haspopup="dialog"
          aria-expanded={Boolean(filtersAnchor)}
          aria-controls={filtersAnchor ? filtersId : undefined}
          sx={{ flexShrink: 0, color: hasAdvancedFilters ? '#ffd54a' : undefined }}
          clickSfx="ChangeTab"
          onClick={(event) => setFiltersAnchor(event.currentTarget)}
        >
          <Tune />
        </GameIconButton>
      </div>
      <div style={{ display: 'flex', gap: '6px', flexShrink: '0' }}>
        <GameButton
          responsiveText
          sx={{ flex: 1, fontSize: '90%' }}
          aria-label={t('Clear deployment')}
          disabled={!groups.some((group) => group.deployed.length > 0)}
          onClick={onClear}
        >
          {t('Clear')}
        </GameButton>
        <GameButton
          responsiveText
          sx={{ flex: 1, fontSize: '90%' }}
          aria-label={t('Auto place formation')}
          disabled={deploymentFull || !groups.some((group) => group.reserves.length > 0)}
          onClick={onAutoPlace}
        >
          {t('Auto place')}
        </GameButton>
      </div>
      <Popover
        id={filtersId}
        open={Boolean(filtersAnchor)}
        anchorEl={filtersAnchor}
        onClose={() => {
          playSfx('DialogClose');
          setFiltersAnchor(null);
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        slotProps={{
          paper: {
            role: 'dialog',
            'aria-label': t('Advanced unit filters'),
            sx: { p: 2, width: 300, maxWidth: 'calc(100vw - 24px)' },
          },
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          <Typography sx={{ fontSize: '150%', fontWeight: 600, textAlign: 'center' }}>
            {t('Unit filters')}
          </Typography>
          <Select
            multiple
            displayEmpty
            size="small"
            color="secondary"
            value={selectedSchools}
            inputProps={{ 'aria-label': t('Filter units by school') }}
            renderValue={(selected) =>
              selected.length
                ? selected.map((school) => t(battleSchoolLabels[school])).join(', ')
                : t('All schools')
            }
            onChange={(event) => {
              const value = event.target.value;
              const selected = typeof value === 'string' ? value.split(',') : value;
              setSelectedSchools(schoolOptions.filter((school) => selected.includes(school)));
              playSfx('Select');
            }}
          >
            {schoolOptions.map((school) => (
              <MenuItem key={school} value={school}>
                <Checkbox color="secondary" checked={selectedSchools.includes(school)} />
                {t(battleSchoolLabels[school])}
              </MenuItem>
            ))}
          </Select>
          <Select
            multiple
            displayEmpty
            size="small"
            color="secondary"
            value={selectedRoles}
            inputProps={{ 'aria-label': t('Filter units by role') }}
            renderValue={(selected) =>
              selected.length
                ? selected.map((role) => t(roleLabels[role])).join(', ')
                : t('All roles')
            }
            onChange={(event) => {
              const value = event.target.value;
              const selected = typeof value === 'string' ? value.split(',') : value;
              setSelectedRoles(roleOptions.filter((role) => selected.includes(role)));
              playSfx('Select');
            }}
          >
            {roleOptions.map((role) => (
              <MenuItem key={role} value={role}>
                <Checkbox color="secondary" checked={selectedRoles.includes(role)} />
                {t(roleLabels[role])}
              </MenuItem>
            ))}
          </Select>
          <Select
            multiple
            displayEmpty
            size="small"
            color="secondary"
            value={selectedRealms}
            inputProps={{ 'aria-label': t('Filter units by realm') }}
            renderValue={(selected) =>
              selected.length
                ? selected.map((realm) => t(realmToName[realm])).join(', ')
                : t('All realms')
            }
            onChange={(event) => {
              const value = event.target.value;
              const selected = typeof value === 'string' ? value.split(',') : value;
              setSelectedRealms(realms.filter((realm) => selected.includes(realm)));
              playSfx('Select');
            }}
          >
            {[...realms].reverse().map((realm) => (
              <MenuItem key={realm} value={realm}>
                <Checkbox color="secondary" checked={selectedRealms.includes(realm)} />
                {t(realmToName[realm])}
              </MenuItem>
            ))}
          </Select>
          <GameButton
            sx={{ fontSize: '100%' }}
            disabled={!query && !hasAdvancedFilters}
            onClick={() => {
              playSfx('Cancel');
              setFilter('');
              setSelectedSchools([]);
              setSelectedRoles([]);
              setSelectedRealms([]);
            }}
          >
            {t('Clear filters')}
          </GameButton>
        </Box>
      </Popover>
      <div
        style={{
          flex: '1',
          minHeight: '0',
          width: '100%',
          padding: '0 4px 8px 0',
          overflowY: 'auto',
          overscrollBehavior: 'contain',
          scrollbarWidth: 'thin',
          scrollbarColor: '#ad975b80 transparent',
          scrollPaddingBlock: '0',
        }}
        key={JSON.stringify([query, selectedSchools, selectedRoles, selectedRealms])}
      >
        <TutorialWrapper elementId={battleTutorialTargets.reserve}>
          <div role="group" aria-label={t('Available disciples')} style={{ position: 'relative' }}>
            {realmGroups.map(({ realm, groups: realmBuilds }, index) => (
              <section key={realm} style={{ marginTop: index > 0 ? '10px' : undefined }}>
                <RealmGroupHeader realm={realm} compact />
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                    gridAutoRows: '140px',
                    gap: '2px',
                  }}
                >
                  {realmBuilds.map((group) => (
                    <ReserveCard
                      key={group.key}
                      group={group}
                      selected={selected}
                      battlefield={battlefield}
                      onSelect={onSelect}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </TutorialWrapper>
        {!visible.length && (
          <p style={{ fontSize: '80%', margin: '8px' }}>
            {t(
              groups.length
                ? 'No matching builds.'
                : 'Recruit sect disciples to build your roster.',
            )}
          </p>
        )}
      </div>
    </nav>
  );
}
