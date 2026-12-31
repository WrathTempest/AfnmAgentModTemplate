import { Box, Divider, List, ListItem, ListSubheader, Tab, Typography } from '@mui/material';
import { t } from '../../../util/translation';
import React, { ReactNode, useState } from 'react';
import { useSelector } from 'react-redux';
import { manualsMap } from '../../../data/manuals/manuals';
import { techniqueMap } from '../../../data/techniques/techniques';
import type { RootState } from '../../../store';
import { elementToName, TechniqueElement, techniqueElements } from '../../../types/element';
import { realmToName, realmToTier, realms } from '../../../types/realm';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { ManualPreview } from './ManualPreview';
import { ScrollableTabs } from '../../mui/ScrollableTabs';
import { getSeparatorBackground } from '../../../util/getSeparatorBackground';
import { ManualItem } from '../../../types';

export const ManualsList: React.FC = () => {
  const playSfx = usePlaySfx();
  const [filter, setFilter] = useState<'all' | TechniqueElement>('all');
  const knownManuals = useSelector((state: RootState) => state.player.knownManuals);
  const learnedNpcManuals = useSelector((state: RootState) => state.player.learnedNpcManuals);

  // Merge NPC manuals with sect manuals
  const allManualsMap: { [key: string]: ManualItem } = { ...manualsMap };
  if (learnedNpcManuals) {
    for (const npcManual of learnedNpcManuals) {
      allManualsMap[npcManual.id ?? npcManual.name] = npcManual;
    }
  }

  const manuals = knownManuals
    .map((e) => allManualsMap[e.name])
    .filter((e) => {
      if (!e) {
        return false;
      }

      // validate techniques, hide manuals with missing techniques
      for (const stance of e.style.stances) {
        for (const t of stance.stance) {
          const technique = techniqueMap[t];

          if (!technique) {
            return false;
          }
        }
      }

      return true;
    });

  const categories = new Set<TechniqueElement>();
  for (const m of manuals) {
    const types = techniqueMap[m.style.stances[0].stance[0]].type;
    const arr =
      types === 'origin' || types === undefined ? [] : Array.isArray(types) ? types : [types];
    for (const t of arr) categories.add(t);
  }

  const createManualList = (): ReactNode[] => {
    const output: ReactNode[] = [];
    let globalManualIndex = 0;

    for (let i = realms.length - 1; i >= 0; i--) {
      const realm = realms[i];

      const realmItems = manuals
        .filter((e) => {
          if (filter === 'all') return true;
          const types = techniqueMap[e.style.stances[0].stance[0]].type;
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

      if (realmItems.length === 0) {
        continue;
      }

      output.push(
        <li key={`section-${realm}`}>
          <ul style={{ margin: 0, padding: 0, paddingLeft: '2px', paddingRight: '2px' }}>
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
            {realmItems.map((e) => {
              const isTutorialTarget = globalManualIndex++ === 0;
              return (
                <ListItem key={e.id ?? e.name} disablePadding disableGutters>
                  <ManualPreview
                    key={e.id ?? e.name}
                    manual={e}
                    isTutorialTarget={isTutorialTarget}
                  />
                </ListItem>
              );
            })}
          </ul>
        </li>,
      );
    }

    output.push(
      <Box
        key="padding"
        sx={{
          mt: 10,
        }}
      />,
    );

    return output;
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        flexGrow: 1,
      }}
    >
      <ScrollableTabs
        controllerButtons="triggers"
        value={filter}
        onChange={(e, val) => {
          setFilter(val);
          playSfx('ChangeTab');
        }}
        textColor="secondary"
        indicatorColor="secondary"
        variant="scrollable"
        scrollButtons="auto"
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
          }}
          subheader={<li />}
        >
          {createManualList()}
        </List>
      </Box>
    </Box>
  );
};
