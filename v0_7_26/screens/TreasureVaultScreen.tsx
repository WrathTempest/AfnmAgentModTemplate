import { cssVariableStyle } from '../util/inlineStyles';
import { Check } from '@mui/icons-material';
import { Box, Typography, useTheme } from '@mui/material';
import { useContext, useState } from 'react';
import { ControllerContext } from '../components/controller/ControllerContext';
import { ControllerGlyph } from '../components/controller/ControllerGlyph';
import { useDispatch, useSelector } from 'react-redux';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import { GameDialog } from '../components/game/GameDialog';
import PlayerComponent from '../components/game/PlayerComponent';
import { useKeybinding } from '../components/hooks/keybinding/useKeybinding';
import { useGameFlags } from '../components/hooks/useGameFlags';
import { GameButton } from '../components/mui/GameButton';
import { GameCloseButton } from '../components/mui/GameCloseButton';
import BackgroundImage from '../components/mui/BackgroundImage';
import { useDiscordPresence } from '../components/hooks/useDiscordPresence';
import sectFavourIcon from '../assets/item/treasure/sectFavour.png';
import vaultInterior from '../assets/screens/vaultInterior.png';
import { locationMap } from '../data/locations/locations';
import { getVaultPaymentPlan } from '../data/locations/sect/sectTreasureVault';
import { realms, realmToName, realmToTier, type Realm } from '../types/realm';
import type { AppDispatch, RootState } from '../store';
import { navigate } from '../store/slices/screenSlice';
import { setLastSelectedVaultFloor } from '../store/slices/characterUiPreferencesSlice';
import type { Item } from '../types/item';
import type { VaultBuilding, VaultOffering } from '../types/location';
import { getFullItem } from '../util/getFullItem';
import { t } from '../util/translation';
import {
  canAccessVaultFloor,
  claimVaultOffering,
  getAvailableVaultMissionSlipRealms,
  getReclaimableVaultOfferingId,
} from './TreasureVaultScreen.claim';
import { TreasureVaultRewardReveal } from './TreasureVaultRewardReveal';

const displayPositions = [
  { left: '29%', top: 'clamp(25%, calc(58% - 235px), 28%)' },
  { left: '71%', top: 'clamp(25%, calc(58% - 235px), 28%)' },
  { left: 'max(24%, 365px)', top: '58%' },
  { left: '76%', top: '58%' },
  { left: '50%', top: '44.5%' },
];
const displaysPerRoom = displayPositions.length;
const vaultBorder = '#d4af37';
const vaultAccent = '#e4bd76';

const VaultPaymentBreakdown = ({
  entries,
  slips,
  iconSize,
  fontSize,
}: {
  entries: [Realm, number][];
  slips: VaultBuilding['slips'];
  iconSize: number;
  fontSize: string;
}) => (
  <Box
    component="span"
    sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 0.75 }}
  >
    {entries.map(([realm, stacks]) => (
      <Box
        key={realm}
        component="span"
        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.4 }}
      >
        <Box
          component="img"
          src={slips[realm].icon}
          alt=""
          sx={{ width: iconSize, height: iconSize, objectFit: 'contain', flexShrink: 0 }}
        />
        <Typography component="span" sx={{ fontSize, lineHeight: 1.1 }}>
          {stacks} {t(slips[realm].name)}
        </Typography>
      </Box>
    ))}
  </Box>
);

const artworkFor = (offering: VaultOffering) =>
  offering.repeatableFavour !== undefined
    ? [{ name: offering.id, icon: sectFavourIcon }]
    : offering.rewards.map(getFullItem);

const VaultRewardArtwork = ({
  items,
  singleSize,
}: {
  items: Pick<Item, 'name' | 'icon'>[];
  singleSize: string;
}) => (
  <>
    {items.map((reward, index) => {
      if (items.length === 1) {
        return (
          <Box
            key={reward.name}
            component="img"
            src={reward.icon}
            alt=""
            sx={{
              objectFit: 'contain',
              filter: 'drop-shadow(0 5px 5px rgba(0,0,0,.85))',
            }}
            style={{
              width: singleSize,
              height: singleSize,
            }}
          />
        );
      }

      const fan = items.length > 3;
      const primary = items.length === 3 && index === 0;
      let offset = index - (items.length - 1) / 2;
      if (items.length === 3) {
        if (index === 0) offset = 0;
        else if (index === 1) offset = -1;
        else offset = 1;
      }
      const spread = fan ? 10.5 : 22;

      return (
        <Box
          key={`${reward.name}-${index}`}
          component="img"
          src={reward.icon}
          alt=""
          sx={{
            position: 'absolute',
            height: '70%',
            objectFit: 'contain',
            filter: 'drop-shadow(0 5px 5px rgba(0,0,0,.9))',
            pointerEvents: 'none',
          }}
          style={{
            left: `${50 + offset * spread}%`,
            top: `${primary ? 43 : 45 + Math.abs(offset) * 4}%`,
            width: fan ? '42%' : primary ? '64%' : '54%',
            transform: `translate(-50%, -50%) rotate(${offset * (fan ? 10 : 16)}deg)`,
            zIndex: primary ? items.length + 1 : index + 1,
          }}
        />
      );
    })}
  </>
);

export const TreasureVaultScreen = () => {
  const controllerActive = useContext(ControllerContext).active;
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const theme = useTheme();
  const isDarkMode = theme.palette.mode === 'dark';
  const { flags } = useGameFlags();
  const locationData = useSelector((state: RootState) => state.location);
  const inventory = useSelector((state: RootState) => state.inventory);
  const player = useSelector((state: RootState) => state.player.player);
  const calendar = useSelector((state: RootState) => state.calendar);
  const lastSelectedVaultFloor = useSelector(
    (state: RootState) => state.characterUiPreferences.lastSelectedVaultFloor,
  );
  const [selectedRealm, setSelectedRealm] = useState<Realm | undefined>(lastSelectedVaultFloor);
  const [displayPage, setDisplayPage] = useState(0);
  const [redeemedRealm, setRedeemedRealm] = useState<Realm>();
  const [selectedId, setSelectedId] = useState<string>();
  const [revealedTreasure, setRevealedTreasure] = useState<{
    offering: VaultOffering;
    items: Item[];
  }>();

  const location = locationMap[locationData.current];
  const vault = location.buildings?.find(
    (building): building is VaultBuilding => building.kind === 'vault',
  );
  const vaultState = locationData.locations[locationData.current]?.buildingState.vault;
  const purchased = vaultState?.kind === 'vault' ? vaultState.purchased : [];
  const reclaimableId = getReclaimableVaultOfferingId(purchased, inventory, locationData.locations);
  const actualRealm = player.realmOverride ?? player.realm;
  const effectiveContentRealm =
    player.contentRealmOverride &&
    realms.indexOf(player.contentRealmOverride) > realms.indexOf(actualRealm)
      ? player.contentRealmOverride
      : actualRealm;
  const missionBuildingState =
    locationData.locations[locationData.current]?.buildingState.mission;
  const existingMissionState =
    missionBuildingState?.kind === 'mission' ? missionBuildingState : undefined;
  const availableMissionSlipRealms = getAvailableVaultMissionSlipRealms(
    flags,
    calendar,
    effectiveContentRealm,
    existingMissionState,
    locationData.current,
  );
  const offeredRealms = realms.filter((realm) => {
    const pool = vault?.itemPool[realm];
    if (!pool?.length) return false;
    // Keep the floor open when its last slip is redeemed.
    if (realm === redeemedRealm) return true;
    const hasSlip = inventory.items.some(
      (item) => item.name === vault?.slips[realm].name && item.stacks > 0,
    );
    if (pool.every((entry) => entry.repeatableFavour !== undefined)) return hasSlip;
    return canAccessVaultFloor(realm, hasSlip, availableMissionSlipRealms);
  });
  const activeRealm =
    selectedRealm && offeredRealms.includes(selectedRealm)
      ? selectedRealm
      : (offeredRealms.find((realm) =>
          vault?.itemPool[realm].some(
            (offering) => offering.repeatableFavour === undefined && !purchased.includes(offering.id),
          ),
        ) ?? offeredRealms[0]);

  useDiscordPresence(t('Browsing the Treasure Vault'));

  useKeybinding(0.1, {
    Escape: () => {
      playSfx('Cancel');
      dispatch(navigate('location'));
    },
  });

  if (!vault || !activeRealm) return null;

  const balance = (realm: Realm) =>
    inventory.items.find((item) => item.name === vault.slips[realm].name)?.stacks ?? 0;
  const ownedSlips = balance(activeRealm);
  const paymentPlanFor = (offering: VaultOffering): [Realm, number][] => {
    if (offering.repeatableFavour !== undefined) {
      return ownedSlips >= offering.cost ? [[activeRealm, offering.cost]] : [];
    }
    const plan = getVaultPaymentPlan(activeRealm, offering.cost, balance);
    return realms.filter((realm) => plan[realm] > 0).map((realm) => [realm, plan[realm]]);
  };
  const additionalSlips = realms
    .slice(realms.indexOf(activeRealm) + 1)
    .reduce((total, realm) => total + balance(realm), 0);

  const offerings = vault.itemPool[activeRealm];
  const treasures = offerings.filter((entry) => entry.repeatableFavour === undefined);
  const favour = offerings.find((entry) => entry.repeatableFavour !== undefined);
  const pageCount = Math.max(1, Math.ceil(treasures.length / displaysPerRoom));
  const page = Math.min(displayPage, pageCount - 1);
  const visibleOfferings = treasures.slice(page * displaysPerRoom, (page + 1) * displaysPerRoom);
  const selectedOffering = offerings.find((offering) => offering.id === selectedId);
  const showingFavour = selectedOffering?.repeatableFavour !== undefined;
  const selectedRewardItems = selectedOffering ? artworkFor(selectedOffering) : [];
  const selectedOwned = selectedOffering ? purchased.includes(selectedOffering.id) : false;
  const selectedReclaimable = reclaimableId !== undefined && selectedOffering?.id === reclaimableId;
  const selectedPaymentPlan =
    selectedOffering && !selectedOwned ? paymentPlanFor(selectedOffering) : [];

  const chooseFloor = (realm: Realm) => {
    setSelectedRealm(realm);
    dispatch(setLastSelectedVaultFloor(realm));
    setDisplayPage(0);
    setSelectedId(undefined);
    playSfx('ChangeTab');
  };

  const chooseDisplay = (nextPage: number) => {
    setDisplayPage(nextPage);
    setSelectedId(undefined);
    playSfx('ChangeTab');
  };

  const claim = (offering: VaultOffering) => {
    const result = dispatch(claimVaultOffering(offering, activeRealm));
    if (!result.ok) return;
    if (result.offering.repeatableFavour !== undefined) {
      setSelectedRealm(activeRealm);
      setRedeemedRealm(activeRealm);
      playSfx('Favour');
      return;
    }

    setSelectedId(undefined);
    setRevealedTreasure({ offering: result.offering, items: result.rewards });
  };

  return (
    <Box
      sx={{
        position: 'relative',
        flexGrow: 1,
        minHeight: 0,
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        color: '#fff1d3',
      }}
    >
      <BackgroundImage image={vaultInterior} screenEffect="sparkle" />
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background:
            'linear-gradient(180deg, rgba(5,4,6,.68), transparent 30%, transparent 68%, rgba(5,4,6,.7))',
        }}
      />

      <Box
        role="tablist"
        aria-orientation="vertical"
        sx={{
          position: 'absolute',
          top: '43%',
          left: 22,
          transform: 'translateY(-50%)',
          zIndex: 2,
          p: 1.5,
          width: 220,
          maxHeight: 'clamp(35%, calc(114% - 490px), 78%)',
          overflowY: 'auto',
          background: 'rgba(13, 10, 11, .82)',
          boxShadow: '0 8px 30px rgba(0,0,0,.55)',
        }}
        style={{
          border: `1px solid ${vaultBorder}`,
        }}
      >
        <Typography
          sx={{
            fontFamily: 'fancyFont',
            color: '#ffe5ac',
            fontSize: '140%',
            mb: 1,
            textAlign: 'center',
          }}
        >
          {t('Treasure Vault', undefined, 'screenLabel')}
        </Typography>
        {controllerActive && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
            <ControllerGlyph button="previous" />
            <ControllerGlyph button="next" />
          </Box>
        )}
        {offeredRealms.map((realm) => {
          const floorOfferings = vault.itemPool[realm].filter(
            (offering) => offering.repeatableFavour === undefined,
          );
          const floorPurchasedCount = floorOfferings.filter((offering) =>
            purchased.includes(offering.id),
          ).length;
          const floorIsFullyPurchased =
            floorOfferings.length > 0 && floorPurchasedCount === floorOfferings.length;

          return (
            <GameButton
              key={realm}
              role="tab"
              aria-selected={realm === activeRealm}
              tabIndex={controllerActive ? -1 : 0}
              selected={realm === activeRealm}
              onClick={() => chooseFloor(realm)}
              sx={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                mb: 0.75,
                py: 0.4,
                fontSize: '100%',
              }}
              style={{
                filter: floorIsFullyPurchased ? 'brightness(0.82)' : undefined,
              }}
            >
              <Typography
                sx={{
                  fontSize: '100%',
                  letterSpacing: 1,
                }}
                style={{
                  color: vaultAccent,
                }}
              >
                {t('Floor')} {realmToTier[realm]}
              </Typography>
              <Typography
                sx={{
                  fontFamily: 'fancyFont',
                  fontSize: '100%',
                  lineHeight: 1.1,
                  whiteSpace: 'nowrap',
                }}
              >
                {t(realmToName[realm])}
              </Typography>
              <Typography
                sx={{
                  fontSize: '80%',
                  lineHeight: 1,
                }}
                style={{
                  color: vaultAccent,
                }}
              >
                {floorOfferings.length > 0 ? (
                  <>
                    {floorPurchasedCount}/{floorOfferings.length} {t('Purchased')}
                  </>
                ) : (
                  t('Sect Favour')
                )}
              </Typography>
            </GameButton>
          );
        })}
      </Box>

      <Box
        sx={{
          position: 'absolute',
          top: 20,
          left: '50%',
          transform: 'translateX(-50%)',
          zIndex: 2,
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          minWidth: 450,
          px: 2.5,
          py: 1.2,
          background: 'rgba(13, 10, 11, .86)',
        }}
        style={{
          border: `1px solid ${vaultBorder}`,
          boxShadow: `0 0 26px ${vaultAccent}55, 0 8px 30px rgba(0,0,0,.55)`,
        }}
      >
        <Box
          component="img"
          src={vault.slips[activeRealm].icon}
          alt=""
          sx={{
            width: 72,
            height: 72,
            objectFit: 'contain',
          }}
          style={{
            filter: `drop-shadow(0 0 16px ${vaultAccent})`,
          }}
        />
        <Box sx={{ flexGrow: 1 }}>
          <Typography
            sx={{
              fontSize: '115%',
              letterSpacing: 2,
              textTransform: 'uppercase',
            }}
            style={{
              color: vaultAccent,
            }}
          >
            {t('Floor')} {realmToTier[activeRealm]} · {t(realmToName[activeRealm])}
          </Typography>
          <Typography sx={{ fontFamily: 'fancyFont', fontSize: '160%', color: '#ffe9b8' }}>
            {t(vault.slips[activeRealm].name)}
          </Typography>
        </Box>
        <Box sx={{ textAlign: 'center', minWidth: 48 }}>
          <Typography
            sx={{
              fontFamily: 'fancyFont',
              fontSize: '220%',
              lineHeight: 1,
            }}
            style={{
              color: vaultAccent,
            }}
          >
            {ownedSlips}
            {additionalSlips > 0 && `+${additionalSlips}`}
          </Typography>
          <Typography sx={{ fontSize: '110%' }}>{t('Owned')}</Typography>
        </Box>
      </Box>

      <GameCloseButton
        onClose={() => dispatch(navigate('location'))}
        sx={{
          position: 'absolute',
          top: 30,
          right: 30,
          zIndex: 10,
          width: '75px',
          height: '75px',
        }}
      />

      {favour && (
        <GameButton
          onClick={() => {
            setSelectedId(favour.id);
            playSfx('ChangeTab');
          }}
          sx={{
            position: 'absolute',
            bottom: 22,
            right: 22,
            zIndex: 2,
            gap: 1,
            px: 2.5,
            py: 1,
            textTransform: 'none',
            fontSize: '110%',
          }}
        >
          <Box component="img" src={sectFavourIcon} alt="" sx={{ width: 56, height: 56 }} />
          <Box component="span" sx={{ display: 'grid', gap: 0.5 }}>
            <Typography component="span" sx={{ fontFamily: 'fancyFont', fontSize: '110%' }}>
              {t(favour.displayName)}
            </Typography>
            <Box component="span" sx={{ color: vaultAccent }}>
              <VaultPaymentBreakdown
                entries={[[activeRealm, favour.cost]]}
                slips={vault.slips}
                iconSize={24}
                fontSize="90%"
              />
            </Box>
          </Box>
        </GameButton>
      )}

      {visibleOfferings.map((offering, index) => {
        const rewardItems = artworkFor(offering);
        const reclaimable = offering.id === reclaimableId;
        const owned = purchased.includes(offering.id) && !reclaimable;
        const paymentPlan = paymentPlanFor(offering);
        return (
          <Box
            key={offering.id}
            component="button"
            type="button"
            disabled={owned}
            aria-label={
              reclaimable
                ? `${t('Reclaim blueprint')}: ${t(offering.displayName)}`
                : owned
                  ? `${t('Purchased')}: ${t(offering.displayName)}`
                  : t(offering.displayName)
            }
            onClick={() => {
              setSelectedId(offering.id);
              playSfx('ChangeTab');
            }}
            sx={{
              position: 'absolute',
              transform: 'translate(-50%, -50%)',
              width: 'clamp(105px, 6.5vw, 130px)',
              aspectRatio: '1',
              border: 0,
              borderRadius: '50%',
              outline: 'none',
              p: 0,
              color: '#fff0cc',
              background: 'transparent',
              textAlign: 'center',
              zIndex: 1,
              fontSize: '100%',
              '&:not(:disabled):hover .vault-display-frame': {
                transform: 'scale(1.09)',
                boxShadow: 'var(--afnm-treasurevaultscreen-20-0)',
              },
              '&:focus-visible .vault-display-frame': {
                boxShadow: 'var(--afnm-treasurevaultscreen-20-1)',
              },
            }}
            style={cssVariableStyle({
              ...(visibleOfferings.length === 1
                ? { left: '50%', top: '44.5%' }
                : displayPositions[index]),
              '--afnm-treasurevaultscreen-20-0': `0 0 30px ${vaultAccent}, inset 0 0 20px ${vaultAccent}66`,
              '--afnm-treasurevaultscreen-20-1': `0 0 0 4px ${vaultAccent}, 0 0 30px ${vaultAccent}`,
              cursor: owned ? 'default' : 'pointer',
              filter: owned ? 'brightness(.6) saturate(.45)' : undefined,
            })}
          >
            <Box
              component="span"
              className="vault-display-frame"
              sx={{
                position: 'relative',
                zIndex: 1,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
                height: '100%',
                borderRadius: '50%',
                border: 'var(--afnm-ring-treasurevaultscreen-21-0)',
                background:
                  'radial-gradient(circle at 50% 42%, rgba(105,65,35,.92), rgba(28,19,20,.96) 68%, rgba(7,6,9,.98))',
                transition: 'transform .2s, box-shadow .2s',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  inset: 6,
                  border: '1px solid rgba(255,225,166,.7)',
                  borderRadius: '50%',
                  pointerEvents: 'none',
                },
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  inset: -8,
                  border: 'var(--afnm-ring-treasurevaultscreen-21-2)',
                  borderRadius: '50%',
                  pointerEvents: 'none',
                },
              }}
              style={cssVariableStyle({
                boxShadow: `0 0 24px ${vaultAccent}aa, inset 0 0 16px ${vaultAccent}55, 0 9px 14px rgba(0,0,0,.7)`,
                '--afnm-ring-treasurevaultscreen-21-0': `3px ridge ${vaultBorder}`,
                '--afnm-ring-treasurevaultscreen-21-2': `2px dotted ${vaultBorder}bb`,
              })}
            >
              <VaultRewardArtwork items={rewardItems} singleSize="76%" />
            </Box>
            {owned && (
              <Box
                component="span"
                aria-hidden="true"
                sx={{
                  position: 'absolute',
                  top: -8,
                  right: -10,
                  zIndex: 3,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 36,
                  height: 36,
                  borderRadius: '50%',
                  background: 'rgba(28, 22, 18, .96)',
                  boxShadow: '0 3px 9px rgba(0,0,0,.8)',
                }}
                style={{
                  border: `2px solid ${vaultBorder}`,
                }}
              >
                <Check sx={{ color: '#fff0cc', fontSize: '180%' }} />
              </Box>
            )}
            <Box
              component="span"
              sx={{
                position: 'absolute',
                zIndex: 2,
                top: 'calc(100% + 12px)',
                left: '50%',
                transform: 'translateX(-50%)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                width: 'clamp(220px, 18vw, 250px)',
                minHeight: 100,
                px: 2,
                py: 0.75,
                border: 'var(--afnm-ring-treasurevaultscreen-25-0)',
                borderRadius: '6px',
                background: 'linear-gradient(180deg, #624127, #30211b 20%, #1a1311 70%, #2c1d17)',
                boxShadow: 'inset 0 0 0 3px rgba(208,158,94,.14), 0 5px 10px rgba(0,0,0,.72)',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  inset: 4,
                  border: '1px solid rgba(224,176,107,.3)',
                  borderRadius: '2px',
                  pointerEvents: 'none',
                },
              }}
              style={cssVariableStyle({
                '--afnm-ring-treasurevaultscreen-25-0': `1px solid ${vaultBorder}`,
              })}
            >
              <Box
                component="span"
                sx={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '100%',
                  minHeight: 40,
                }}
              >
                <Typography
                  component="span"
                  sx={{
                    fontFamily: 'fancyFont',
                    fontSize: '100%',
                    lineHeight: 1.2,
                    overflowWrap: 'break-word',
                    color: '#fff0cc',
                    textShadow: '0 2px 3px #090606',
                  }}
                >
                  {t(offering.displayName)}
                </Typography>
              </Box>
              <Box
                component="span"
                sx={{
                  position: 'relative',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 0.5,
                  width: '100%',
                  pt: 1,
                  borderTop: '1px solid rgba(224,176,107,.35)',
                }}
                style={{
                  color: vaultAccent,
                }}
              >
                {owned || reclaimable ? (
                  <Typography component="span" sx={{ fontSize: '100%', lineHeight: 1.1 }}>
                    {reclaimable ? t('Reclaim blueprint') : t('Purchased')}
                  </Typography>
                ) : paymentPlan.length > 0 ? (
                  <VaultPaymentBreakdown
                    entries={paymentPlan}
                    slips={vault.slips}
                    iconSize={16}
                    fontSize="85%"
                  />
                ) : (
                  <VaultPaymentBreakdown
                    entries={[[activeRealm, offering.cost]]}
                    slips={vault.slips}
                    iconSize={16}
                    fontSize="85%"
                  />
                )}
              </Box>
            </Box>
          </Box>
        );
      })}

      {pageCount > 1 && (
        <Box
          sx={{
            position: 'absolute',
            bottom: 22,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 2,
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            p: 1,
            background: 'rgba(13,10,11,.85)',
          }}
          style={{
            border: `1px solid ${vaultBorder}`,
          }}
        >
          <GameButton
            disabled={page === 0}
            onClick={() => chooseDisplay(page - 1)}
            sx={{ fontSize: '120%' }}
          >
            {t('Previous display')}
          </GameButton>
          <Typography
            sx={{
              minWidth: 60,
              textAlign: 'center',
            }}
            style={{
              color: vaultAccent,
            }}
          >
            {page + 1} / {pageCount}
          </Typography>
          <GameButton
            disabled={page >= pageCount - 1}
            onClick={() => chooseDisplay(page + 1)}
            sx={{ fontSize: '120%' }}
          >
            {t('Next display')}
          </GameButton>
        </Box>
      )}

      <Box sx={{ position: 'absolute', bottom: 0, left: 0, zIndex: 3 }}>
        <PlayerComponent />
      </Box>

      {selectedOffering && (
        <GameDialog
          id="vault-treasure"
          title={t(selectedOffering.displayName)}
          onClose={() => setSelectedId(undefined)}
          closeSfx="BuildingLeave"
          width={showingFavour ? 'md' : 'lg'}
          height={showingFavour ? 'auto' : '60vh'}
          showBackdrop
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              p: 2,
              flexGrow: 1,
              minHeight: 0,
            }}
          >
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  sm: 'minmax(160px, 28%) minmax(0, 1fr)',
                  md: 'minmax(220px, 30%) minmax(0, 1fr)',
                },
                gridTemplateRows: { xs: 'auto minmax(0, 1fr)', sm: 'minmax(0, 1fr)' },
                gap: 3,
                flexGrow: 1,
                minHeight: 0,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'flex-start',
                  gap: 2,
                  minHeight: 0,
                  pt: 1,
                  pr: { xs: 0, sm: 3 },
                  borderRight: { xs: 'none', sm: '1px solid rgba(224,176,107,.35)' },
                }}
              >
                <Box
                  sx={{
                    position: 'relative',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: {
                      xs: 'min(100%, 160px)',
                      sm: 'min(100%, 220px)',
                      md: 'min(100%, 280px)',
                    },
                    aspectRatio: '1',
                    borderRadius: '50%',
                    border: 'var(--afnm-ring-treasurevaultscreen-41-0)',
                    background:
                      'radial-gradient(circle at 50% 40%, rgba(105,65,35,.92), rgba(28,19,20,.96) 68%, rgba(7,6,9,.98))',
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      inset: 9,
                      border: '1px solid rgba(255,225,166,.7)',
                      borderRadius: '50%',
                      pointerEvents: 'none',
                    },
                  }}
                  style={cssVariableStyle({
                    boxShadow: `0 0 28px ${vaultAccent}77, inset 0 0 24px ${vaultAccent}55`,
                    '--afnm-ring-treasurevaultscreen-41-0': `3px ridge ${vaultBorder}`,
                  })}
                >
                  <VaultRewardArtwork items={selectedRewardItems} singleSize="76%" />
                </Box>
                {selectedOffering.rewards.length > 1 && (
                  <Typography
                    sx={{
                      fontSize: '110%',
                    }}
                    style={{
                      color: isDarkMode ? '#d8cbb5' : '#5a4a2a',
                    }}
                  >
                    {t('Contains {count} [[{count} | 1 : reward | rewards]]', {
                      count: selectedOffering.rewards.length,
                    })}
                  </Typography>
                )}
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 3,
                  minWidth: 0,
                  minHeight: 0,
                  overflowY: 'auto',
                  pr: 1,
                  py: 1,
                  textAlign: 'left',
                }}
              >
                {showingFavour && (
                  <Typography aria-live="polite" sx={{ fontSize: '140%' }}>
                    {t('Sect Favour')} · {inventory.favour.toLocaleString()}
                    <br />
                    {t(vault.slips[activeRealm].name)} · {ownedSlips}
                  </Typography>
                )}
                {t(selectedOffering.loreDescription)
                  .split('\n\n')
                  .map((paragraph, index) => (
                    <Typography
                      key={index}
                      component="p"
                      sx={{
                        m: 0,
                        fontSize: '125%',
                        lineHeight: 1.6,
                      }}
                      style={{
                        color: isDarkMode ? '#e7d9bd' : '#3e2723',
                      }}
                    >
                      {paragraph}
                    </Typography>
                  ))}
              </Box>
            </Box>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
                flexWrap: 'wrap',
                flexShrink: 0,
                pt: 2,
                mt: 2,
                borderTop: '1px solid rgba(224,176,107,.35)',
              }}
            >
              <Box sx={{ color: isDarkMode ? vaultAccent : '#7a5a18' }}>
                {selectedOwned ? (
                  <Typography sx={{ fontFamily: 'fancyFont', fontSize: '140%' }}>
                    {selectedReclaimable ? t('Free') : t('Claimed')}
                  </Typography>
                ) : (
                  <VaultPaymentBreakdown
                    entries={
                      selectedPaymentPlan.length > 0
                        ? selectedPaymentPlan
                        : [[activeRealm, selectedOffering.cost]]
                    }
                    slips={vault.slips}
                    iconSize={30}
                    fontSize="125%"
                  />
                )}
              </Box>
              <GameButton
                disabled={!selectedReclaimable && (selectedOwned || selectedPaymentPlan.length === 0)}
                onClick={() => claim(selectedOffering)}
                sx={{ fontSize: '120%' }}
              >
                {selectedReclaimable
                  ? t('Reclaim blueprint')
                  : selectedOwned
                    ? t('Claimed')
                    : selectedPaymentPlan.length > 0
                      ? t('Claim treasure')
                      : t('Requires treasure slip')}
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
      {revealedTreasure && (
        <TreasureVaultRewardReveal
          offering={revealedTreasure.offering}
          items={revealedTreasure.items}
          onClose={() => setRevealedTreasure(undefined)}
        />
      )}
    </Box>
  );
};
