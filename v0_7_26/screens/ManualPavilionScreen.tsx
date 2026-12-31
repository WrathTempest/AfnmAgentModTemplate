import { addMetric } from '../util/playerMetrics';
import { GameFlowBinding } from '../mcp/GameFlowBinding';
import { choiceFlow } from '../mcp/choiceFlow';
import { tutorialContexts } from '../data/tutorial/tutorialContexts';
import { Box, Divider, List, ListSubheader, Tab, Typography } from '@mui/material';

import React, { ReactElement, ReactNode, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import background from '../assets/screens/manual/background.png';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import { GameDialog } from '../components/game/GameDialog';
import PlayerComponent from '../components/game/PlayerComponent';
import BackgroundImage from '../components/mui/BackgroundImage';
import { GameButton } from '../components/mui/GameButton';
import { itemKindPluralToName } from '../types/item';
import { GameTooltip } from '../components/tooltip/GameTooltip';
import { TechniqueTooltip } from '../components/tooltip/TechniqueTooltip';
import TutorialWrapper from '../components/tutorial/TutorialWrapper';
import { craneAtTheFordManual } from '../data/manuals/sectManuals/craneAtTheFord';
import { sectManuals } from '../data/manuals/manuals';
import { techniqueMap } from '../data/techniques/techniques';
import {
  advancingFistManualItem,
  closeManualPavilionScreen,
  purchaseManualButton,
} from '../data/tutorial/tutorialIds';
import type { AppDispatch, RootState } from '../store';
import { removeFavour } from '../store/slices/inventorySlice';
import { learnManual } from '../store/slices/playerSlice';
import { navigate } from '../store/slices/screenSlice';
import { advanceTutorial } from '../store/slices/tutorialSlice';
import { elementToName, TechniqueElement, techniqueElements } from '../types/element';
import { TechniqueAvatar } from '../components/game/techniques/TechniqueAvatar';
import { Realm, realmScaling, realmToName, realmToTier, realms } from '../types/realm';
import { usePlayerCombatEntities } from '../components/hooks/usePlayerCombatEntities';
import { formatNumber } from '../util/formatNumber';
import { getTrophyPlayerRealm } from '../util/getTrophyPlayerRealm';
import { ScrollableTabs } from '../components/mui/ScrollableTabs';
import { getSeparatorBackground } from '../util/getSeparatorBackground';
import { ManualItem } from '../types';
import { getRulePreviewText } from '../util/storedRuleUtils';
import { t } from '../util/translation';
import { useDiscordPresence } from '../components/hooks/useDiscordPresence';
import { ManualCoverCard } from '../components/game/ManualCoverCard';

interface ManualComponentProps {
  manual: ManualItem;
}

const ManualComponent: React.FC<ManualComponentProps> = (props) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);
  const inventory = useSelector((state: RootState) => state.inventory);
  const combatEntity = getPlayerCombatEntity();

  const dispatch = useDispatch<AppDispatch>();

  const known = useSelector((state: RootState) => state.player.knownManuals) ?? [];
  const isKnown = known.find((e) => e.name === props.manual.name);

  const [selected, setSelected] = useState<boolean>(false);

  const createTechniquePreview = (
    techniqueName: string,
    index: number,
    techniqueList: boolean,
  ): ReactElement => {
    const technique = techniqueMap[techniqueName];

    const techniqueKnown = player.knownTechniques.find((e) => e.name === techniqueName);

    return (
      <GameTooltip
        key={index}
        provider={() => (
          <TechniqueTooltip technique={technique} entity={combatEntity} opponent={undefined} />
        )}
      >
        <Box
          sx={{
            position: 'relative',
            alignSelf: 'center',
          }}
        >
          <TechniqueAvatar technique={technique} entity={combatEntity} size="large" />
          {techniqueKnown && techniqueList && (
            <>
              <Box
                sx={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  top: 0,
                  left: 0,
                  background: 'rgba(0,0,0,0.3)',
                  borderRadius: '50%',
                  pointerEvents: 'none',
                }}
              />
              <Typography
                sx={{
                  color: 'white',
                  textAlign: 'center',
                  position: 'absolute',
                  left: '50%',
                  top: '50%',
                  fontSize: '120%',
                  pointerEvents: 'none',
                  transform: 'translate3d(-50%, -50%, 0) rotate3d(0,0,1,-0.1turn)',
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                }}
              >
                {t('Known')}
              </Typography>
            </>
          )}
        </Box>
      </GameTooltip>
    );
  };

  const stances = props.manual.style.stances;
  const techniques: string[] = [];

  for (const stance of stances) {
    stance.stance.forEach((e) => (!techniques.includes(e) ? techniques.push(e) : ''));
  }

  const techniquesKnown =
    techniques.filter((t) => !player.knownTechniques.find((e) => e.name === t)).length === 0;
  const discount = techniquesKnown ? 50 : 0;
  const cost = 1000 * realmScaling[props.manual.realm] * (1 - discount / 100);
  const missingMoney = inventory.favour < cost;

  return (
    <Box sx={{ minWidth: 0 }}>
      <TutorialWrapper
        elementId={advancingFistManualItem}
        enabled={props.manual.name === craneAtTheFordManual.name}
      >
        <ManualCoverCard
          name={t(props.manual.displayName ?? props.manual.name)}
          manual={props.manual}
          cost={cost}
          discount={discount}
          acquired={Boolean(isKnown)}
          onClick={() => {
            setSelected(true);
            playSfx('Learn');
            if (props.manual.name === craneAtTheFordManual.name) {
              dispatch(advanceTutorial(advancingFistManualItem));
            }
          }}
          onMouseEnter={() => playSfx('Hover')}
        />
      </TutorialWrapper>
      {selected && (
        <GameDialog
          id="manual-pavilion-technique-detail"
          onClose={() => setSelected(false)}
          showBackdrop
          width="md"
          height="70vh"
          removePad
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'row',
              flexGrow: 1,
              mt: 5,
              minHeight: 0,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                ml: 5,
                mr: 2,
                minHeight: 0,
              }}
            >
              <Typography
                sx={{
                  fontSize: '125%',
                  textAlign: 'center',
                }}
              >
                {t(itemKindPluralToName['technique'])}
              </Typography>
              <Divider orientation="horizontal" variant="fullWidth"></Divider>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  pt: 1,
                  gap: 2,
                  overflowY: 'auto',
                }}
              >
                {techniques.map((e, i) => createTechniquePreview(e, i, true))}
              </Box>
            </Box>
            <Divider orientation="vertical" variant="fullWidth"></Divider>
            <Box
              sx={{
                flexGrow: 1,
                display: 'flex',
                flexDirection: 'column',
                pr: 3,
              }}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  flexGrow: 1,
                  flexBasis: 0,
                  overflowY: 'auto',
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'row',
                    mb: 1,
                  }}
                >
                  <Box
                    sx={{
                      display: 'flex',
                      flexGrow: 6,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '200%',
                        textAlign: 'right',
                        fontStyle: 'italic',
                        ml: 3,
                      }}
                    >
                      {t(props.manual.style.displayName ?? props.manual.style.name)}
                    </Typography>
                  </Box>
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    background: 'rgba(0,0,0,0.15)',
                    border: `1px solid #d4af37`,
                    borderRadius: '20px',
                    mt: 2,
                    ml: 2,
                    pr: 2,
                    py: 2,
                  }}
                >
                  <Typography
                    sx={{
                      ml: 3,
                    }}
                  >
                    {t(props.manual.description)}
                  </Typography>
                </Box>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    flexGrow: 2,
                  }}
                >
                  {props.manual.style.stances.map((e) => (
                    <>
                      <Box
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          background: 'rgba(0,0,0,0.15)',
                          border: '1px solid rgba(0,0,0,0.2)',
                          borderRadius: '2px',
                          mt: 2,
                          ml: 2,
                          py: 2,
                        }}
                      >
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'row',
                            alignItems: 'center',
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: '150%',
                              fontWeight: 600,
                              ml: 2,
                              mb: 1,
                              flexGrow: 7,
                            }}
                          >
                            {t(e.name)}
                          </Typography>
                          {e.stanceRule && (
                            <Typography
                              sx={{
                                pr: 2,
                              }}
                            >
                              {t('Recommended Rule') +
                                ' [' +
                                getRulePreviewText(e.stanceRule) +
                                ']'}
                            </Typography>
                          )}
                        </Box>

                        <Divider orientation="horizontal"></Divider>
                        <Box
                          sx={{
                            display: 'flex',
                            gap: 2,
                            ml: 2,
                            mt: 2,
                          }}
                        >
                          {e.stance.map((w, i) => createTechniquePreview(w, i, true))}
                        </Box>
                      </Box>
                    </>
                  ))}
                </Box>
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  overflowY: 'auto',
                }}
              >
                <Typography
                  sx={{
                    mt: 2,
                    fontSize: '150%',
                    textAlign: 'center',
                  }}
                >
                  {isKnown ? '' : `${t('Cost')}: ${formatNumber(cost)} ${t('Sect Favour')}`}
                </Typography>
                {!isKnown && techniquesKnown && (
                  <Typography
                    sx={{
                      fontSize: '120%',
                      textAlign: 'center',
                      opacity: 0.8,
                    }}
                  >
                    {t('Discounted due to knowing all techniques')}
                  </Typography>
                )}
                {!isKnown && (
                  <Box
                    sx={{
                      mt: 2,
                      display: 'flex',
                      justifyContent: 'center',
                      pb: 2,
                    }}
                  >
                    <TutorialWrapper elementId={purchaseManualButton}>
                      <GameButton
                        disabled={missingMoney}
                        onClick={() => {
                          dispatch(learnManual(props.manual));
                          dispatch(removeFavour(cost));
                          addMetric('manualPavilionFavourSpent', cost);
                          setSelected(false);
                          playSfx('Confirm');
                          dispatch(advanceTutorial(purchaseManualButton));
                        }}
                      >
                        <Typography
                          sx={{
                            fontSize: '150%',
                            px: 2,
                          }}
                        >
                          {missingMoney ? t('Insufficient Sect Favour') : t('Buy Manual')}
                        </Typography>
                      </GameButton>
                    </TutorialWrapper>
                  </Box>
                )}
              </Box>
            </Box>
          </Box>
        </GameDialog>
      )}
    </Box>
  );
};
export const ManualPavilionScreen: React.FC = () => {
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);
  const knownManuals = useSelector((state: RootState) => state.player.knownManuals);
  const dispatch = useDispatch<AppDispatch>();

  const [filter, setFilter] = useState<'all' | TechniqueElement>('all');

  useDiscordPresence(t('Browsing Manuals'));

  const playerRealmIndex = Math.max(1, realms.indexOf(getTrophyPlayerRealm(player)));

  const categories = new Set<string>();
  for (const m of sectManuals) {
    if (realms.indexOf(m.realm as Realm) > playerRealmIndex) {
      continue;
    }

    for (const element of techniqueElements) {
      if (techniqueMap[m.style.stances[0].stance[0]].type === element) {
        categories.add(element);
      }
    }
  }

  const createManuals = () => {
    const output: ReactNode[] = [];

    for (let i = playerRealmIndex; i >= 0; i--) {
      const realm = realms[i];
      const floorManuals = sectManuals
        .filter((manual) => !knownManuals?.some((known) => known.name === manual.name))
        .filter((m) => {
          if (filter === 'all') return true;
          const types = techniqueMap[m.style.stances[0].stance[0]].type;
          const arr =
            types === 'origin' || types === undefined ? [] : Array.isArray(types) ? types : [types];
          return arr.includes(filter);
        })
        .filter((e) => e.realm === realm)
        .sort((a, b) => {
          const aTypes = techniqueMap[a.style.stances[0].stance[0]].type;
          const bTypes = techniqueMap[b.style.stances[0].stance[0]].type;
          const aPrimary: TechniqueElement =
            aTypes === 'origin' || aTypes === undefined || Array.isArray(aTypes) ? 'none' : aTypes;
          const bPrimary: TechniqueElement =
            bTypes === 'origin' || bTypes === undefined || Array.isArray(bTypes) ? 'none' : bTypes;
          return techniqueElements.indexOf(aPrimary) - techniqueElements.indexOf(bPrimary);
        });

      if (floorManuals.length === 0) {
        continue;
      }

      output.push(
        <li key={t('section-{realm}', { realm })}>
          <ul style={{ margin: 0, padding: 0 }}>
            <ListSubheader
              disableGutters
              sx={(theme) => ({
                background: getSeparatorBackground(theme),
                mx: 2,
              })}
            >
              <Box
                key={realm}
                sx={{
                  display: 'flex',
                  mt: 4,
                  mb: 2,
                }}
              >
                <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 5 }} />
                <Typography
                  sx={{
                    fontSize: '120%',
                    alignSelf: 'center',
                  }}
                >
                  {t(`${realmToName[realm]} (${realmToTier[realm]})`)}
                </Typography>
                <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 5 }} />
              </Box>
            </ListSubheader>
            <Box
              key={realm + 'manuals'}
              sx={{
                display: 'grid',
                gridTemplateColumns:
                  'repeat(auto-fill, minmax(min(100%, max(220px, 14em, calc((100% - 60px) / 4))), 1fr))',
                gap: '24px 20px',
                px: 3,
                pb: 3,
              }}
            >
              {floorManuals.map((e) => (
                <ManualComponent key={e.name} manual={e} />
              ))}
            </Box>
          </ul>
        </li>,
      );
    }

    return output;
  };

  return (
    <Box
      sx={{
        position: 'relative',
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <BackgroundImage image={background} screenEffect="dust" />
      <GameDialog
        id={tutorialContexts.manualPavilion}
        onClose={() => dispatch(navigate('location'))}
        removePad
        closeElementId={closeManualPavilionScreen}
        closeSfx="BuildingLeave"
        title={t('Sect Manual Pavilion')}
      >
        <GameFlowBinding flow={() => choiceFlow('manual_school', filter, [{ id: 'all', label: 'All', select: () => setFilter('all') }, ...techniqueElements.filter(element => categories.has(element)).map(element => ({ id: element, label: element, select: () => setFilter(element) }))])} />
        <Box
          sx={{
            flexGrow: 1,
            minHeight: 0,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <ScrollableTabs
            value={filter}
            onChange={(e, val) => {
              setFilter(val);
              playSfx('ChangeTab');
            }}
            textColor="secondary"
            indicatorColor="secondary"
            variant="scrollable"
            scrollButtons="auto"
            sx={{ mt: 2 }}
          >
            <Tab
              label={
                <Typography
                  onMouseEnter={() => playSfx('Hover')}
                  sx={{
                    fontWeight: 600,
                  }}
                >
                  {t('All')}
                </Typography>
              }
              value="all"
            />
            {techniqueElements
              .filter((e) => categories.has(e))
              .map((e) => (
                <Tab
                  key={e}
                  label={
                    <Typography
                      onMouseEnter={() => playSfx('Hover')}
                      sx={{
                        fontWeight: 600,
                      }}
                    >
                      {t(elementToName[e], {}, 'element')}
                    </Typography>
                  }
                  value={e}
                />
              ))}
          </ScrollableTabs>
          <Box
            sx={{
              flexGrow: 1,
              position: 'relative',
            }}
          >
            <List
              disablePadding
              sx={{
                width: '100%',
                height: '100%',
                position: 'absolute',
                overflowY: 'auto',
                overflowX: 'hidden',
                scrollbarGutter: 'stable',
              }}
              subheader={<li />}
            >
              {createManuals()}
            </List>
          </Box>
        </Box>
      </GameDialog>
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <PlayerComponent />
        </Box>
      </Box>
    </Box>
  );
};
