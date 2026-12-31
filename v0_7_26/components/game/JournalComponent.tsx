import { Box, Tab, Typography } from '@mui/material';
import { ReactNode, useState } from 'react';
import { QuestComponent } from './QuestComponent';
import { RecipesComponent } from './RecipesComponent';
import { usePlaySfx } from '../audio/usePlaySfx';
import { ReputationComponent } from './ReputationComponent';
import { EventsComponent } from './EventsComponent';
import { HistoryLogComponent } from './HistoryLogComponent';
import { RumoursComponent } from './RumoursComponent';
import { ScrollableTabs } from '../mui/ScrollableTabs';
import { t } from '../../util/translation';
import { useModTabs } from '../../mod/useModTabs';
import { ModTabContent } from '../../mod/ModTabContent';

type BuiltInJournalTab = 'quests' | 'recipes' | 'reputations' | 'events' | 'history' | 'rumours';

export interface JournalComponentProps {
  initialTab?: 'quests' | 'events';
  onEventSelect?: (locationKey: string) => void;
  onReputationSelect?: (locationKey: string) => void;
}

export const JournalComponent: React.FC<JournalComponentProps> = ({
  initialTab = 'quests',
  onEventSelect,
  onReputationSelect,
}) => {
  const playSfx = usePlaySfx();
  const [tab, setTab] = useState<BuiltInJournalTab | string>(initialTab);
  const modTabs = useModTabs('journal');

  const createTab = (): ReactNode => {
    switch (tab) {
      case 'quests':
        return <QuestComponent />;
      case 'recipes':
        return <RecipesComponent canStartCraft={false} controllerButtons="triggers" />;
      case 'reputations':
        return <ReputationComponent onSelect={onReputationSelect} />;
      case 'events':
        return <EventsComponent onSelect={onEventSelect} />;
      case 'history':
        return <HistoryLogComponent />;
      case 'rumours':
        return <RumoursComponent />;
      default: {
        const modTab = modTabs.find((entry) => entry.id === tab);
        if (modTab) {
          return <ModTabContent key={modTab.key} tab={modTab} />;
        }
        return null;
      }
    }
  };

  return (
    <Box
      sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        pt: 3,
      }}
    >
      <ScrollableTabs
        value={tab}
        onChange={(e, val) => {
          setTab(val);
          playSfx('ChangeTab');
        }}
        textColor="secondary"
        indicatorColor="secondary"
        centered
      >
        <Tab
          value="quests"
          label={
            <Typography
              onMouseEnter={() => playSfx('Hover')}
              sx={{
                fontWeight: 600,
              }}
            >
              {t('Quests')}
            </Typography>
          }
        />
        <Tab
          value="recipes"
          label={
            <Typography
              onMouseEnter={() => playSfx('Hover')}
              sx={{
                fontWeight: 600,
              }}
            >
              {t('Recipes', undefined, 'itemKindPlural')}
            </Typography>
          }
        />
        <Tab
          value="reputations"
          label={
            <Typography
              onMouseEnter={() => playSfx('Hover')}
              sx={{
                fontWeight: 600,
              }}
            >
              {t('Reputations')}
            </Typography>
          }
        />
        <Tab
          value="events"
          label={
            <Typography
              onMouseEnter={() => playSfx('Hover')}
              sx={{
                fontWeight: 600,
              }}
            >
              {t('World Events')}
            </Typography>
          }
        />
        <Tab
          value="history"
          label={
            <Typography
              onMouseEnter={() => playSfx('Hover')}
              sx={{
                fontWeight: 600,
              }}
            >
              {t('History')}
            </Typography>
          }
        />
        <Tab
          value="rumours"
          label={
            <Typography
              onMouseEnter={() => playSfx('Hover')}
              sx={{
                fontWeight: 600,
              }}
            >
              {t('Rumours', undefined, 'screenLabel')}
            </Typography>
          }
        />
        {modTabs.map((modTab) => (
          <Tab
            key={modTab.key}
            value={modTab.id}
            label={
              <Typography
                onMouseEnter={() => playSfx('Hover')}
                sx={{
                  fontWeight: 600,
                }}
              >
                {t(modTab.title)}
              </Typography>
            }
          />
        ))}
      </ScrollableTabs>
      <Box
        sx={{
          flexGrow: 1,
          position: 'relative',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
          }}
        >
          {createTab()}
        </Box>
      </Box>
    </Box>
  );
};
