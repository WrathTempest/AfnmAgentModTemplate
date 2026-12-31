import { GameFlowBinding } from '../mcp/GameFlowBinding';
import { choiceFlow } from '../mcp/choiceFlow';
import { cssVariableStyle } from '../util/inlineStyles';
import React, { ReactNode, useMemo, useState, useRef } from 'react';
import { t } from '../util/translation';
import { getRecipeDisplayItem } from '../util/recipeDisplayItem';
import { useDiscordPresence } from '../components/hooks/useDiscordPresence';

import { Avatar, Box, Checkbox, Chip, Divider, TextField, Typography } from '@mui/material';
import { GroupedVirtuosoHandle } from 'react-virtuoso';
import { Search } from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import auctionIcon from '../assets/ui/location/buildings/auction.png';
import stoneIcon from '../assets/item/uncutStone/stone (1).png';
import background from '../assets/screens/recipeLibrary/background.png';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import GestureGroupedVirtuoso from '../components/mui/GestureGroupedVirtuoso';
import { GameDialog } from '../components/game/GameDialog';
import ItemComponent from '../components/game/ItemComponent';
import PlayerComponent from '../components/game/PlayerComponent';
import { PopoverButton } from '../components/mui/PopoverButton';
import { useGameFlags } from '../components/hooks/useGameFlags';
import { useStickyState } from '../components/hooks/useStickyState';
import BackgroundImage from '../components/mui/BackgroundImage';
import { CropTooltip } from '../components/tooltip/CropTooltip';
import { GameTooltip } from '../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../components/tooltip/GameTooltipBox';
import { ItemTooltip } from '../components/tooltip/ItemTooltip';
import TutorialWrapper from '../components/tutorial/TutorialWrapper';
import { fuzzyMatch } from '../util/fuzzyMatch';
import { limitedStringify, realmFilterSkipKeys } from '../util/limitedStringify';
import { collectPassiveSearchText } from '../util/passiveSearchText';
import { auctionItemPool } from '../data/auction/itemPool';
import { crops } from '../data/crops/crops';
import { soilConditionMap } from '../data/crops/soilConditions';
import { doneAuction, doneFallenStar, doneStoneCutting } from '../data/flags/auctionFlags';
import { itemMap } from '../data/items/items';
import { recipes } from '../data/items/recipes/recipes';
import { locationMap, locations } from '../data/locations/locations';
import {
  chenmaiAuctionName,
  shugouChasmName,
  shenTianCourtName,
} from '../data/locations/locationNames';
import { mineConfigs } from '../data/mine/mineConfigs';
import { monsters } from '../data/monsters/monsters';
import { recipeListItem } from '../data/tutorial/tutorialIds';
import type { AppDispatch, RootState } from '../store';
import { navigate } from '../store/slices/screenSlice';
import { addMetric } from '../util/playerMetrics';
import { advanceTutorial } from '../store/slices/tutorialSlice';
import { EnemyEntity } from '../types/entity';
import { Crop } from '../types/herbField';
import { RecipeItem } from '../types/item';
import { GameLocation, HouseBuilding, buildingTypeToName } from '../types/location';
import { MineChamber } from '../types/mine';
import { rarities } from '../types/rarity';
import { Realm, realmProgress, realmToName, realmToTier, realms } from '../types/realm';
import { usePlayerCombatEntities } from '../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../components/hooks/usePlayerCraftingEntities';
import { getCompendiumMaterialNames } from '../util/compendiumMaterialDiscovery';
import { getItemBorderCol } from '../util/getItemBorderCol';
import { useUnlockedLocations } from '../components/hooks/useUnlockedLocations';
import {
  shugouChasm,
  shugouChasmEntered,
  shugouChasmNormalDrops,
  shugouChasmRareDrops,
} from '../data/locations/coreFormation/shugouChasm';
import { Guild } from '../types/guild';
import { guilds } from '../data/guilds/guilds';
import { uncutStones } from '../data/items/uncutStones';
import { fallenStars } from '../data/fallenStar/fallenStar';
import { GameButton } from '../components/mui/GameButton';
import { Character } from '../types';
import { characterMap } from '../data/characters/characters';
import { getCharacterLocation } from '../util/getCharacterLocation';
import { evalExp } from '../util/evalExpNoFloor';
import { getCharacterVisuals } from '../util/getCharacterVisuals';
import { getSeparatorBackground } from '../util/getSeparatorBackground';

export const CompendiumScreen: React.FC = () => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();
  const dispatch = useDispatch<AppDispatch>();
  const virtuosoRef = useRef<GroupedVirtuosoHandle>(null);

  const player = useSelector((state: RootState) => state.player.player);
  const gameData = useSelector((state: RootState) => state.gameData);
  const inventory = useSelector((state: RootState) => state.inventory);
  const charactersData = useSelector((state: RootState) => state.characters);
  const fallenStar = useSelector((state: RootState) => state.fallenStar);

  const locationData = useSelector((state: RootState) => state.location);
  const inHouse = useSelector((state: RootState) => state.house.inHouse);
  const guildState = useSelector((state: RootState) => state.guild);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const location: GameLocation = locationMap[locationData.current];
  const houseBuilding = location.buildings?.find((e) => e.kind === 'house') as HouseBuilding;

  const { flags } = useGameFlags();
  const { get: getUnlockedLocations } = useUnlockedLocations();
  const playerRealmIndex = realms.indexOf(player.realmOverride ?? player.realm);

  const [selected, setSelected] = useState<string | undefined>(undefined);
  const [hideFullyDiscovered, setHideFullyDiscovered] = useStickyState<boolean>(
    false,
    'compendium.hideFullyDiscovered',
  );
  const [hideLowerRealm, setHideLowerRealm] = useStickyState<boolean>(
    false,
    'compendium.hideLowerRealm',
  );
  const [materialFilter, setMaterialFilter] = useStickyState<string>(
    '',
    'compendium.materialFilter',
  );

  useDiscordPresence(t('Browsing the Compendium'));

  const inspectMaterial = (name: string) => {
    dispatch(advanceTutorial(recipeListItem));
    if (selected !== name) addMetric('compendiumMaterialsInspected/' + name);
    setSelected(name);
    playSfx('ChangeTab');
  };

  const getAllMaterials = (): string[] => {
    let materialNames = Array.from(
      getCompendiumMaterialNames(inventory, player.realmOverride ?? player.realm, flags),
    );

    // Apply filters
    if (hideFullyDiscovered) {
      const knownRecipes = new Set(inventory.recipes.map((e) => e.name));
      materialNames = materialNames.filter((materialName) => {
        const recipesUsingMaterial = recipes.filter(
          (recipe) =>
            !recipe.hideFromCompendium &&
            Array.isArray(recipe.ingredients) &&
            recipe.ingredients.some((ingredient) => ingredient.item.name === materialName),
        );

        if (recipesUsingMaterial.find((e) => !knownRecipes.has(e.name))) {
          return true;
        }

        return false;
      });
    }

    if (hideLowerRealm) {
      materialNames = materialNames.filter((materialName) => {
        const material = itemMap[materialName];
        if (material.realm === 'any') return true; // Always show 'any' realm materials
        return realms.indexOf(material.realm) >= playerRealmIndex;
      });
    }

    if (materialFilter.trim()) {
      materialNames = materialNames.filter((materialName) => {
        const material = itemMap[materialName];
        return fuzzyMatch(
          (
            limitedStringify(material, 4, realmFilterSkipKeys) +
            ' ' +
            collectPassiveSearchText(material)
          ).toLocaleLowerCase(),
          materialFilter.trim().toLocaleLowerCase(),
        );
      });
    }

    return materialNames;
  };

  const getGroupedMaterials = () => {
    const materialNames = getAllMaterials();
    const materials = materialNames.map((e) => itemMap[e]);

    const groups: { realm: Realm; count: number }[] = [];
    const items: typeof materials = [];

    for (let i = realms.length - 1; i >= 0; i--) {
      const realm = realms[i];

      const realmMaterials = materials
        .filter((e) => e.realm === realm)
        .sort(
          (a, b) =>
            rarities.indexOf(b.rarity) - rarities.indexOf(a.rarity) || a.name.localeCompare(b.name),
        );

      if (realmMaterials.length === 0) {
        continue;
      }

      groups.push({ realm, count: realmMaterials.length });
      items.push(...realmMaterials);
    }

    return { groups, items };
  };

  const monsterLocations = useMemo(() => {
    const map = new Map<string, GameLocation[]>();
    for (const loc of locations) {
      if (!loc.enemies) {
        continue;
      }
      for (const locationEnemy of loc.enemies) {
        const name = locationEnemy.enemy.name;
        if (!map.has(name)) {
          map.set(name, []);
        }
        const existing = map.get(name)!;
        if (!existing.find((l) => l.name === loc.name)) {
          existing.push(loc);
        }
      }
    }
    return map;
  }, []);

  const findBeastSource = (item: string): ReactNode[] => {
    const output: EnemyEntity[] = [];

    const added = new Set<string>();
    for (const monster of monsters) {
      if (monster.hideFromCompendium || added.has(monster.name)) {
        continue;
      }

      for (const drop of monster.drops) {
        if (drop.item.name === item) {
          output.push(monster);
          added.add(monster.name);
          break;
        }
      }
    }

    output.sort((a, b) => a.name.localeCompare(b.name));

    return output.map((e) => (
      <Box
        key={e.name}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          width: '120px',
          height: '150px',
          p: 1,
          background: 'rgba(0,0,0,0.1)',
        }}
      >
        {gameData.flags['kill' + e.name] !== undefined ? (
          <GameTooltip
            provider={() => {
              const locs = monsterLocations.get(e.name) ?? [];
              return (
                <GameTooltipBox>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '120%',
                      }}
                    >
                      {t(e.name)}
                    </Typography>
                    <Typography
                      sx={{
                        fontWeight: 600,
                        opacity: 0.7,
                      }}
                    >
                      {t(
                        `${realmToName[e.realm]} (${realmToTier[e.realm]}) ${e.realmProgress} spirit beast`,
                      )}
                    </Typography>
                    {locs.length > 0 && (
                      <Box
                        sx={{
                          mt: 1,
                        }}
                      >
                        <Typography
                          sx={{
                            fontWeight: 600,
                            fontSize: '90%',
                          }}
                        >
                          {t('Found in:')}
                        </Typography>
                        {locs.map((loc) => (
                          <Typography
                            key={loc.name}
                            sx={{
                              fontSize: '90%',
                              opacity: 0.8,
                            }}
                          >
                            {t(loc.displayName ?? loc.name)}
                          </Typography>
                        ))}
                      </Box>
                    )}
                  </Box>
                </GameTooltipBox>
              );
            }}
          >
            <Box
              style={{
                border: `5px outset ${getItemBorderCol('treasure')}`,
              }}
              sx={{
                alignSelf: 'center',
                width: '75px',
                height: '75px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                position: 'relative',
                background: 'rgb(50,50,50)',
                overflow: 'hidden',
              }}
            >
              <Box
                component="img"
                src={e.image}
                sx={{
                  position: 'absolute',
                  width: '75px',
                  height: '75px',
                  top: '0',
                  left: '-10px',
                }}
              />
            </Box>
          </GameTooltip>
        ) : (
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '120%',
                    }}
                  >
                    {t('???', {}, 'unknown')}
                  </Typography>
                  <Typography
                    sx={{
                      fontWeight: 600,
                      opacity: 0.7,
                    }}
                  >
                    {t('Unknown spirit beast')}
                  </Typography>
                </Box>
              </GameTooltipBox>
            )}
          >
            <Box
              style={{
                border: `5px outset ${getItemBorderCol('treasure')}`,
              }}
              sx={{
                alignSelf: 'center',
                width: '75px',
                height: '75px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                background: 'rgb(50,50,50)',
              }}
            >
              <Typography
                sx={{
                  color: 'white',
                  textAlign: 'center',
                  fontSize: '400%',
                  fontFamily: 'unknown',
                }}
              >
                {t('?')}
              </Typography>
            </Box>
          </GameTooltip>
        )}
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Typography
          sx={{
            mt: 1,
            textAlign: 'center',
            fontSize: '90%',
            fontWeight: 600,
            lineHeight: '15px',
          }}
        >
          {gameData.flags['kill' + e.name] !== undefined ? t(e.name) : t('???', {}, 'unknown')}
        </Typography>
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
      </Box>
    ));
  };

  const findShopSource = (item: string): ReactNode[] => {
    const output = new Map<string, { location: GameLocation; type: string }>();

    for (const location of locations) {
      if (location.buildings) {
        for (const building of location.buildings) {
          if (building.kind === 'favourExchange' || building.kind === 'market') {
            let containedInShop = false;
            for (let i = 0; i <= playerRealmIndex; i++) {
              const items = [
                ...building.itemPool[realms[i]],
                ...(building.reputationPool?.[realms[i]] ?? []),
              ];
              for (const i of items) {
                if (i.name === item) {
                  output.set(location.name, {
                    location,
                    type: t(buildingTypeToName[building.kind]),
                  });
                  containedInShop = true;
                  break;
                }
              }

              if (containedInShop) {
                break;
              }
            }
          }
        }
      }
    }

    const sorted = Array.from(output.keys()).sort((a, b) => a.localeCompare(b));

    const { names: unlockedLocations } = getUnlockedLocations();

    return sorted.map((e) => (
      <Box
        key={e}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          width: '120px',
          height: '150px',
          p: 1,
          background: 'rgba(0,0,0,0.1)',
        }}
      >
        {unlockedLocations.has(e) ? (
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '120%',
                    }}
                  >
                    {t(e)}
                  </Typography>
                  <Typography
                    sx={{
                      fontWeight: 600,
                      opacity: 0.7,
                    }}
                  >
                    {t('Location')}
                  </Typography>
                </Box>
              </GameTooltipBox>
            )}
          >
            <Box
              style={{
                border: `5px outset ${getItemBorderCol('mount')}`,
              }}
              sx={{
                alignSelf: 'center',
                width: '75px',
                height: '75px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                position: 'relative',
                background: 'rgb(50,50,50)',
                overflow: 'hidden',
              }}
            >
              <Box
                component="img"
                src={output.get(e)?.location?.icon}
                sx={{
                  position: 'absolute',
                  width: '75px',
                  height: '75px',
                  top: '0',
                  left: '-5px',
                }}
              />
            </Box>
          </GameTooltip>
        ) : (
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '120%',
                    }}
                  >
                    {t(e)}
                  </Typography>
                  <Typography
                    sx={{
                      fontWeight: 600,
                      opacity: 0.7,
                    }}
                  >
                    {t('Undiscovered location')}
                  </Typography>
                </Box>
              </GameTooltipBox>
            )}
          >
            <Box
              style={{
                border: `5px outset ${getItemBorderCol('mount')}`,
              }}
              sx={{
                alignSelf: 'center',
                width: '75px',
                height: '75px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                background: 'rgb(50,50,50)',
              }}
            >
              <Typography
                sx={{
                  color: 'white',
                  textAlign: 'center',
                  fontSize: '400%',
                  fontFamily: 'unknown',
                }}
              >
                {t('?')}
              </Typography>
            </Box>
          </GameTooltip>
        )}
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Typography
          sx={{
            mt: 1,
            textAlign: 'center',
            fontSize: '90%',
            fontWeight: 600,
            lineHeight: '15px',
          }}
        >
          {t('{name} {type}', { name: e, type: output.get(e)?.type ?? '' })}
        </Typography>
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
      </Box>
    ));
  };

  const findMerchantSource = (item: string): ReactNode[] => {
    const output: { character: Character; location: string }[] = [];

    const { names: unlockedLocations } = getUnlockedLocations();

    for (const character of Object.values(characterMap)) {
      if (!evalExp(character.condition, flags)) {
        continue;
      }

      const characterData = charactersData.characterData[character.name];
      if (!characterData) {
        continue;
      }

      const location = getCharacterLocation(character, characterData, flags, false, '', fallenStar);
      if (!location) {
        continue;
      }

      const def = character.definitions[characterData.defIndex ?? 0];
      if (!def || def.kind === 'enemy') {
        continue;
      }

      const shopInteraction = def.shopInteraction?.findLast(
        (e) => evalExp(e.condition, flags) && (!e.locations || e.locations.includes(location)),
      );

      if (!shopInteraction) {
        continue;
      }

      let containedInShop = false;
      for (let i = 0; i <= playerRealmIndex; i++) {
        const items = shopInteraction.stock[realms[i]];
        for (const i of items) {
          if (i.name === item) {
            output.push({ character, location });
            containedInShop = true;
            break;
          }
        }

        if (containedInShop) {
          break;
        }
      }
    }

    const sorted = output.sort((a, b) =>
      t(a.character.displayName ?? a.character.name).localeCompare(
        t(b.character.displayName ?? b.character.name),
      ),
    );

    return sorted.map((e) => (
      <Box
        key={e.character.name}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          width: '120px',
          height: '150px',
          p: 1,
          background: 'rgba(0,0,0,0.1)',
        }}
      >
        {unlockedLocations.has(e.location) ? (
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '120%',
                    }}
                  >
                    {t(e.character.displayName ?? e.character.name)}
                  </Typography>
                  <Typography
                    sx={{
                      fontWeight: 600,
                      opacity: 0.7,
                    }}
                  >
                    {t('Character')}
                  </Typography>
                </Box>
              </GameTooltipBox>
            )}
          >
            <Box
              style={{
                border: `5px outset ${getItemBorderCol('clothing')}`,
              }}
              sx={{
                alignSelf: 'center',
                width: '75px',
                height: '75px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                position: 'relative',
                background: 'rgb(50,50,50)',
                overflow: 'hidden',
              }}
            >
              <Box
                component="img"
                src={getCharacterVisuals(e.character, flags).portrait}
                sx={{
                  position: 'absolute',
                  width: '75px',
                  height: '75px',
                  top: '0',
                  left: '-5px',
                }}
              />
            </Box>
          </GameTooltip>
        ) : (
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '120%',
                    }}
                  >
                    {t('Unknown')}
                  </Typography>
                  <Typography
                    sx={{
                      fontWeight: 600,
                      opacity: 0.7,
                    }}
                  >
                    {t('Undiscovered character')}
                  </Typography>
                </Box>
              </GameTooltipBox>
            )}
          >
            <Box
              style={{
                border: `5px outset ${getItemBorderCol('clothing')}`,
              }}
              sx={{
                alignSelf: 'center',
                width: '75px',
                height: '75px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                background: 'rgb(50,50,50)',
              }}
            >
              <Typography
                sx={{
                  color: 'white',
                  textAlign: 'center',
                  fontSize: '400%',
                  fontFamily: 'unknown',
                }}
              >
                {t('?')}
              </Typography>
            </Box>
          </GameTooltip>
        )}
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Typography
          sx={{
            mt: 1,
            textAlign: 'center',
            fontSize: '90%',
            fontWeight: 600,
            lineHeight: '15px',
          }}
        >
          {t(e.character.displayName ?? e.character.name)}
        </Typography>
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
      </Box>
    ));
  };

  const findGuildSource = (item: string): ReactNode[] => {
    const output = new Map<string, { guild: Guild }>();

    for (const guild of guilds) {
      for (const shopItem of Object.values(guild.rankShop).flat()) {
        if (shopItem.name === item) {
          output.set(guild.name, { guild });
          break;
        }
      }
    }

    const sorted = Array.from(output.keys()).sort((a, b) => a.localeCompare(b));

    return sorted.map((e) => (
      <Box
        key={e}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          width: '120px',
          height: '150px',
          p: 1,
          background: 'rgba(0,0,0,0.1)',
        }}
      >
        {guildState.guildRanks?.[e] ? (
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '120%',
                    }}
                  >
                    {t(e)}
                  </Typography>
                  <Typography
                    sx={{
                      fontWeight: 600,
                      opacity: 0.7,
                    }}
                  >
                    {t(output.get(e)?.guild.displayName ?? output.get(e)?.guild.name ?? '')}
                  </Typography>
                </Box>
              </GameTooltipBox>
            )}
          >
            <Box
              style={{
                border: `5px outset ${getItemBorderCol('pill')}`,
              }}
              sx={{
                alignSelf: 'center',
                width: '75px',
                height: '75px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                position: 'relative',
                background: 'rgb(50,50,50)',
                overflow: 'hidden',
              }}
            >
              <Box
                component="img"
                src={output.get(e)?.guild?.icon}
                sx={{
                  position: 'absolute',
                  width: '75px',
                  height: '75px',
                  top: '0',
                  left: '-5px',
                }}
              />
            </Box>
          </GameTooltip>
        ) : (
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '120%',
                    }}
                  >
                    {t(e)}
                  </Typography>
                  <Typography
                    sx={{
                      fontWeight: 600,
                      opacity: 0.7,
                    }}
                  >
                    {t('Undiscovered organisation')}
                  </Typography>
                </Box>
              </GameTooltipBox>
            )}
          >
            <Box
              style={{
                border: `5px outset ${getItemBorderCol('pill')}`,
              }}
              sx={{
                alignSelf: 'center',
                width: '75px',
                height: '75px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                background: 'rgb(50,50,50)',
              }}
            >
              <Typography
                sx={{
                  color: 'white',
                  textAlign: 'center',
                  fontSize: '400%',
                  fontFamily: 'unknown',
                }}
              >
                {t('?')}
              </Typography>
            </Box>
          </GameTooltip>
        )}
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Typography
          sx={{
            mt: 1,
            textAlign: 'center',
            fontSize: '90%',
            fontWeight: 600,
            lineHeight: '15px',
          }}
        >
          {t(e)}
        </Typography>
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
      </Box>
    ));
  };

  const findCropSource = (item: string): ReactNode[] => {
    const output: { crop: Crop; realm: Realm }[] = [];

    for (let i = realms.length - 1; i >= 0; i--) {
      for (const crop of crops[realms[i]]) {
        if (crop.item === item) {
          output.push({ crop, realm: realms[i] });
        }
      }
    }

    return output.map((e) => (
      <Box
        key={e.crop.item + e.realm}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          width: '120px',
          height: '150px',
          p: 1,
          background: 'rgba(0,0,0,0.1)',
        }}
      >
        {realms.indexOf(e.realm) <= playerRealmIndex && playerRealmIndex > 1 ? (
          <GameTooltip
            provider={() => (
              <CropTooltip
                cropRef={{ itemName: e.crop.item, realm: e.realm }}
                player={player}
                inventory={inventory}
                breakthrough={breakthrough}
              />
            )}
          >
            <Box
              style={{
                border: `5px outset ${getItemBorderCol('recuperation')}`,
              }}
              sx={{
                alignSelf: 'center',
                width: '75px',
                height: '75px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                position: 'relative',
                background: 'rgb(50,50,50)',
                overflow: 'hidden',
              }}
            >
              <Box
                component="img"
                src={itemMap[item].icon}
                sx={{
                  position: 'absolute',
                  width: '75px',
                  height: '75px',
                  top: '0',
                  left: '-5px',
                }}
              />
              {e.crop.cost && (
                <Box
                  sx={{
                    display: 'flex',
                    position: 'absolute',
                    top: '4px',
                    left: '4px',
                    pointerEvents: 'none',
                  }}
                >
                  <Avatar
                    src={soilConditionMap[e.crop.cost].icon}
                    sx={{
                      width: '20px',
                      height: '20px',
                      border: '1px solid black',
                    }}
                  />
                </Box>
              )}
              {e.crop.change && (
                <Box
                  sx={{
                    display: 'flex',
                    position: 'absolute',
                    bottom: 0,
                    right: '4px',
                    pointerEvents: 'none',
                  }}
                >
                  <Avatar
                    src={soilConditionMap[e.crop.change].icon}
                    sx={{
                      width: '20px',
                      height: '20px',
                      border: '1px solid black',
                    }}
                  />
                </Box>
              )}
            </Box>
          </GameTooltip>
        ) : (
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '120%',
                    }}
                  >
                    {t('Herb Field Crop')}
                  </Typography>
                  <Typography
                    sx={{
                      fontWeight: 600,
                      opacity: 0.7,
                    }}
                  >
                    {t('Unknown crop')}
                  </Typography>
                </Box>
              </GameTooltipBox>
            )}
          >
            <Box
              style={{
                border: `5px outset ${getItemBorderCol('recuperation')}`,
              }}
              sx={{
                alignSelf: 'center',
                width: '75px',
                height: '75px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                background: 'rgb(50,50,50)',
              }}
            >
              <Typography
                sx={{
                  color: 'white',
                  textAlign: 'center',
                  fontSize: '400%',
                  fontFamily: 'unknown',
                }}
              >
                {t('?')}
              </Typography>
            </Box>
          </GameTooltip>
        )}
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Typography
          sx={{
            mt: 1,
            textAlign: 'center',
            fontSize: '90%',
            fontWeight: 600,
            lineHeight: '15px',
          }}
        >
          {t('Herb Field Crop')}
        </Typography>
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
      </Box>
    ));
  };

  const findMineSource = (item: string): ReactNode[] => {
    const output = new Map<
      string,
      {
        chamber: MineChamber;
        mineName: string;
        minRealm: number;
        strata: string[];
      }
    >();

    for (const config of Object.values(mineConfigs)) {
      const added = new Set<string>();

      for (let i = realms.length - 1; i >= 0; i--) {
        for (const progress of realmProgress) {
          const mineRealmChambers = config.chambers[realms[i]]?.[progress];
          if (!mineRealmChambers) continue;

          const strata = t(`${realmToName[realms[i]]} (${realmToTier[realms[i]]}) ${progress}`);

          for (const chamber of mineRealmChambers) {
            if (added.has(strata)) {
              continue;
            }

            let items: string[] = [];

            if (chamber.kind === 'ore') {
              for (const ore of chamber.ores) {
                items.push(ore.item);
              }
            } else if (chamber.kind === 'random') {
              for (const ore of chamber.items) {
                items.push(ore.item.name);
              }
            } else if (chamber.kind === 'vein') {
              items.push(chamber.ore);
            }

            if (items.includes(item)) {
              const key = `${config.id}::${chamber.name}`;
              let entry = output.get(key);
              if (!entry) {
                entry = {
                  chamber,
                  mineName: config.locationName,
                  minRealm: i,
                  strata: [],
                };
                output.set(key, entry);
              }
              entry.minRealm = Math.min(entry.minRealm, i);
              entry.strata.push(strata);
              added.add(strata);
            }
          }
        }
      }
    }

    const sorted = Array.from(output.keys()).sort((a, b) => a.localeCompare(b));

    return sorted.map((e) => {
      const entry = output.get(e);
      const chamberName = entry?.chamber.name ?? e;
      const mineName = entry?.mineName ?? '';
      return (
        <Box
          key={e}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            width: '120px',
            height: '150px',
            p: 1,
            background: 'rgba(0,0,0,0.1)',
          }}
        >
          {(entry?.minRealm ?? 0) <= playerRealmIndex ? (
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '120%',
                      }}
                    >
                      {t(chamberName)}
                    </Typography>
                    <Typography
                      sx={{
                        fontWeight: 600,
                        opacity: 0.7,
                      }}
                    >
                      {t(`${mineName} chamber`)}
                    </Typography>
                    <Typography
                      sx={{
                        mt: 3,
                        fontWeight: 600,
                        opacity: 0.7,
                      }}
                    >
                      {t('Strata:')}
                    </Typography>
                    {entry?.strata.map((s) => (
                      <Typography key={s} sx={{ opacity: 0.7 }}>
                        {t(s)}
                      </Typography>
                    ))}
                  </Box>
                </GameTooltipBox>
              )}
            >
              <Box
                style={{
                  border: `5px outset ${getItemBorderCol('flare')}`,
                }}
                sx={{
                  alignSelf: 'center',
                  width: '75px',
                  height: '75px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  position: 'relative',
                  background: 'rgb(50,50,50)',
                  overflow: 'hidden',
                }}
              >
                <Box
                  component="img"
                  src={entry?.chamber?.icon}
                  sx={{
                    position: 'absolute',
                    width: '75px',
                    height: '75px',
                    top: '0',
                    left: '-5px',
                  }}
                />
              </Box>
            </GameTooltip>
          ) : (
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '120%',
                      }}
                    >
                      {t(chamberName)}
                    </Typography>
                    <Typography
                      sx={{
                        fontWeight: 600,
                        opacity: 0.7,
                      }}
                    >
                      {t(`Undiscovered ${mineName} chamber`)}
                    </Typography>
                  </Box>
                </GameTooltipBox>
              )}
            >
              <Box
                style={{
                  border: `5px outset ${getItemBorderCol('flare')}`,
                }}
                sx={{
                  alignSelf: 'center',
                  width: '75px',
                  height: '75px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  background: 'rgb(50,50,50)',
                }}
              >
                <Typography
                  sx={{
                    color: 'white',
                    textAlign: 'center',
                    fontSize: '400%',
                    fontFamily: 'unknown',
                  }}
                >
                  {t('?')}
                </Typography>
              </Box>
            </GameTooltip>
          )}
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <Typography
            sx={{
              mt: 1,
              textAlign: 'center',
              fontSize: '90%',
              fontWeight: 600,
              lineHeight: '15px',
            }}
          >
            {t(chamberName)}
          </Typography>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
        </Box>
      );
    });
  };

  const findRecipeSource = (item: string): ReactNode[] => {
    const output: RecipeItem[] = [];

    for (const recipe of recipes) {
      if (recipe.hideFromCompendium) {
        continue;
      }

      if (recipe.baseItem.name === item || recipe.perfectItem.name === item) {
        output.push(recipe);
      }
    }

    output.sort((a, b) => a.name.localeCompare(b.name));

    return output.map((e) => (
      <Box
        key={e.name}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          width: '120px',
          height: '150px',
          p: 1,
          background: 'rgba(0,0,0,0.1)',
        }}
      >
        {inventory.recipes.find((r) => r.name === e.name) !== undefined ? (
          <GameTooltip
            provider={() => (
              <ItemTooltip
                item={e}
                equipped={undefined}
                entity={getPlayerCombatEntity()}
                craftingEntity={getPlayerCraftingEntity()}
                player={player}
              />
            )}
          >
            <Box
              sx={{
                alignSelf: 'center',
              }}
            >
              <ItemComponent item={e} equipped={false} hideKnown />
            </Box>
          </GameTooltip>
        ) : (
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '120%',
                    }}
                  >
                    {t('???', {}, 'unknown')}
                  </Typography>
                  <Typography
                    sx={{
                      fontWeight: 600,
                      opacity: 0.7,
                    }}
                  >
                    {t('Unknown recipe')}
                  </Typography>
                </Box>
              </GameTooltipBox>
            )}
          >
            <Box
              style={{
                border: `5px outset ${getItemBorderCol('recipe')}`,
              }}
              sx={{
                alignSelf: 'center',
                width: '75px',
                height: '75px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                background: 'rgb(50,50,50)',
              }}
            >
              <Typography
                sx={{
                  color: 'white',
                  textAlign: 'center',
                  fontSize: '400%',
                  fontFamily: 'unknown',
                }}
              >
                {t('?')}
              </Typography>
            </Box>
          </GameTooltip>
        )}
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Typography
          sx={{
            mt: 1,
            textAlign: 'center',
            fontSize: '90%',
            fontWeight: 600,
            lineHeight: '15px',
          }}
        >
          {t(e.name)}
        </Typography>
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
      </Box>
    ));
  };

  const findAuctionSource = (item: string): ReactNode[] => {
    if (!gameData.flags[doneAuction]) {
      return [];
    }

    const output: ReactNode[] = [];

    if (auctionItemPool[player.realm].find((e) => e.item.name === item)) {
      output.push(
        <Box
          key={'auction'}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            width: '120px',
            height: '150px',
            p: 1,
            background: 'rgba(0,0,0,0.1)',
          }}
        >
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '120%',
                    }}
                  >
                    {t(chenmaiAuctionName)}
                  </Typography>
                  <Typography
                    sx={{
                      fontWeight: 600,
                      opacity: 0.7,
                    }}
                  >
                    {t('Shen Henda City Building')}
                  </Typography>
                </Box>
              </GameTooltipBox>
            )}
          >
            <Box
              style={{
                border: `5px outset ${getItemBorderCol('formation')}`,
              }}
              sx={{
                alignSelf: 'center',
                width: '75px',
                height: '75px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                position: 'relative',
                background: 'rgb(50,50,50)',
                overflow: 'hidden',
              }}
            >
              <Box
                component="img"
                src={auctionIcon}
                sx={{
                  position: 'absolute',
                  width: '75px',
                  height: '75px',
                  top: '0',
                  left: '-5px',
                }}
              />
            </Box>
          </GameTooltip>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <Typography
            sx={{
              mt: 1,
              textAlign: 'center',
              fontSize: '90%',
              fontWeight: 600,
              lineHeight: '15px',
            }}
          >
            {t(chenmaiAuctionName)}
          </Typography>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
        </Box>,
      );
    }

    return output;
  };

  const findJadeCuttingSource = (item: string): ReactNode[] => {
    if (!gameData.flags[doneStoneCutting]) {
      return [];
    }

    const output: ReactNode[] = [];

    if (uncutStones[player.realm]?.items.find((e) => e.name === item)) {
      output.push(
        <Box
          key={'uncutStone'}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            width: '120px',
            height: '150px',
            p: 1,
            background: 'rgba(0,0,0,0.1)',
          }}
        >
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '120%',
                    }}
                  >
                    {t('Jade Market')}
                  </Typography>
                  <Typography
                    sx={{
                      fontWeight: 600,
                      opacity: 0.7,
                    }}
                  >
                    {t('Shen Tian Court Building')}
                  </Typography>
                </Box>
              </GameTooltipBox>
            )}
          >
            <Box
              style={{
                border: `5px outset ${getItemBorderCol('formation')}`,
              }}
              sx={{
                alignSelf: 'center',
                width: '75px',
                height: '75px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'center',
                position: 'relative',
                background: 'rgb(50,50,50)',
                overflow: 'hidden',
              }}
            >
              <Box
                component="img"
                src={stoneIcon}
                sx={{
                  position: 'absolute',
                  width: '75px',
                  height: '75px',
                  top: '0',
                  left: '-5px',
                }}
              />
            </Box>
          </GameTooltip>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <Typography
            sx={{
              mt: 1,
              textAlign: 'center',
              fontSize: '90%',
              fontWeight: 600,
              lineHeight: '15px',
            }}
          >
            {t(shenTianCourtName)}
          </Typography>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
        </Box>,
      );
    }

    return output;
  };

  const findFallenStarSource = (item: string): ReactNode[] => {
    if (!gameData.flags[doneFallenStar]) {
      return [];
    }

    const output: ReactNode[] = [];

    fallenStars.forEach((star) => {
      if (star.rewardPool.find((e) => e.name === item)) {
        output.push(
          <Box
            key={`fallenStar-${star.name}`}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              width: '120px',
              height: '150px',
              p: 1,
              background: 'rgba(0,0,0,0.1)',
            }}
          >
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '120%',
                      }}
                    >
                      {t(star.displayName ?? star.name)}
                    </Typography>
                    <Typography
                      sx={{
                        fontWeight: 600,
                        opacity: 0.7,
                      }}
                    >
                      {t(`${realmToName[star.realm]} (${realmToTier[star.realm]})`)}
                    </Typography>
                  </Box>
                </GameTooltipBox>
              )}
            >
              <Box
                style={{
                  border: `5px outset ${getItemBorderCol('formation')}`,
                }}
                sx={{
                  alignSelf: 'center',
                  width: '75px',
                  height: '75px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  position: 'relative',
                  background: 'rgb(50,50,50)',
                  overflow: 'hidden',
                }}
              >
                <Box
                  component="img"
                  src={star.image}
                  sx={{
                    position: 'absolute',
                    width: '75px',
                    height: '75px',
                    top: '0',
                    left: '-5px',
                  }}
                />
              </Box>
            </GameTooltip>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Typography
              sx={{
                mt: 1,
                textAlign: 'center',
                fontSize: '90%',
                fontWeight: 600,
                lineHeight: '15px',
              }}
            >
              {t(`{name} (${realmToTier[star.realm]})`, {
                name: star.displayName ?? star.name,
              })}
            </Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
          </Box>,
        );
      }
    });

    return output;
  };

  const findChasmSource = (item: string): ReactNode[] => {
    if (!gameData.flags[shugouChasmEntered]) {
      return [];
    }

    const output: ReactNode[] = [];

    for (const realm of realms) {
      const chasmPool = [...shugouChasmNormalDrops[realm], ...shugouChasmRareDrops[realm]];

      if (chasmPool.find((e) => e.name === item)) {
        output.push(
          <Box
            key={'chasm'}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              width: '120px',
              height: '150px',
              p: 1,
              background: 'rgba(0,0,0,0.1)',
            }}
          >
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <Box
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '120%',
                      }}
                    >
                      {t(shugouChasmName)}
                    </Typography>
                    <Typography
                      sx={{
                        fontWeight: 600,
                        opacity: 0.7,
                      }}
                    >
                      {t(`${realmToName[realm]} (${realmToTier[realm]})`)}
                    </Typography>
                  </Box>
                </GameTooltipBox>
              )}
            >
              <Box
                style={{
                  border: `5px outset ${getItemBorderCol('formation')}`,
                }}
                sx={{
                  alignSelf: 'center',
                  width: '75px',
                  height: '75px',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  position: 'relative',
                  background: 'rgb(50,50,50)',
                  overflow: 'hidden',
                }}
              >
                <Box
                  component="img"
                  src={shugouChasm.icon}
                  sx={{
                    position: 'absolute',
                    width: '75px',
                    height: '75px',
                    top: '0',
                    left: '-5px',
                  }}
                />
              </Box>
            </GameTooltip>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Typography
              sx={{
                mt: 1,
                textAlign: 'center',
                fontSize: '90%',
                fontWeight: 600,
                lineHeight: '15px',
              }}
            >
              {t(`Shugou Chasm (${realmToTier[realm]})`)}
            </Typography>
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
          </Box>,
        );
      }
    }

    return output;
  };

  const createSelected = () => {
    if (!selected) {
      return null;
    }

    const item = itemMap[selected];

    const beastSource = findBeastSource(item.name);
    const shopSource = findShopSource(item.name);
    const cropSource = findCropSource(item.name);
    const mineSource = findMineSource(item.name);
    const recipeSource = findRecipeSource(item.name);
    const auctionSource = findAuctionSource(item.name);
    const chasmSource = findChasmSource(item.name);
    const guildSource = findGuildSource(item.name);
    const jadeCuttingSource = findJadeCuttingSource(item.name);
    const fallenStarSource = findFallenStarSource(item.name);
    const characterSource = findMerchantSource(item.name);

    const sources = [
      ...beastSource,
      ...shopSource,
      ...cropSource,
      ...mineSource,
      ...recipeSource,
      ...auctionSource,
      ...chasmSource,
      ...guildSource,
      ...jadeCuttingSource,
      ...fallenStarSource,
      ...characterSource,
    ];

    const usedIn = recipes
      .filter((e) => !e.hideFromCompendium && Array.isArray(e.ingredients))
      .filter((e) => e.ingredients.find((e) => e.item.name === item.name) !== undefined);

    return (
      <Box
        sx={{
          flexGrow: 1,
          mx: 5,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            m: 2,
            justifyContent: 'center',
          }}
        >
          <GameTooltip
            provider={() => (
              <ItemTooltip
                item={item}
                equipped={undefined}
                entity={getPlayerCombatEntity()}
                craftingEntity={getPlayerCraftingEntity()}
                player={player}
              />
            )}
          >
            <Box>
              <ItemComponent item={item} equipped={false} />
            </Box>
          </GameTooltip>
          <Box
            sx={{
              ml: 5,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <Typography
              sx={{
                fontSize: '200%',
              }}
            >
              {t(item.displayName ?? item.name)}
            </Typography>
          </Box>
        </Box>
        <Typography
          sx={{
            fontSize: '120%',
            fontWeight: 600,
            mt: 5,
            mb: 1,
          }}
        >
          {t('Used in {count} [[{count} | 1 : recipe | recipes]]', {
            count: usedIn.length,
          })}
        </Typography>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '10px',
          }}
        >
          {usedIn
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((e) => {
              const item = { ...getRecipeDisplayItem(e), stacks: 1 };

              if (inventory.recipes.find((r) => r.name === e.name)) {
                return (
                  <GameTooltip
                    provider={() => (
                      <ItemTooltip
                        item={e}
                        equipped={undefined}
                        entity={getPlayerCombatEntity()}
                        craftingEntity={getPlayerCraftingEntity()}
                        player={player}
                      />
                    )}
                  >
                    <Box>
                      <ItemComponent item={item} equipped={false} size="50px" />
                    </Box>
                  </GameTooltip>
                );
              } else {
                return (
                  <GameTooltip
                    provider={() => (
                      <GameTooltipBox>
                        <Box
                          sx={{
                            display: 'flex',
                            flexDirection: 'column',
                          }}
                        >
                          <Typography
                            sx={{
                              fontSize: '120%',
                            }}
                          >
                            {t('???', {}, 'unknown')}
                          </Typography>
                          <Typography
                            sx={{
                              fontWeight: 600,
                              opacity: 0.7,
                            }}
                          >
                            {t('Unknown recipe')}
                          </Typography>
                        </Box>
                      </GameTooltipBox>
                    )}
                  >
                    <Box
                      style={{
                        border: `5px outset ${getItemBorderCol(item.kind)}`,
                      }}
                      sx={{
                        width: '50px',
                        height: '50px',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        background: 'rgb(25,25,25)',
                      }}
                    >
                      <Typography
                        sx={{
                          color: 'white',
                          textAlign: 'center',
                          fontSize: '200%',
                          fontFamily: 'unknown',
                        }}
                      >
                        {t('?')}
                      </Typography>
                    </Box>
                  </GameTooltip>
                );
              }
            })}
        </Box>
        <Typography
          sx={{
            fontSize: '120%',
            fontWeight: 600,
            mt: 5,
            mb: 1,
          }}
        >
          {t('Acquired via {count} [[{count} | 1 : source | sources]]', {
            count: sources.length,
          })}
        </Typography>
        <Box
          sx={{
            flexGrow: 1,
            position: 'relative',
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              overflowY: 'auto',
              overflowX: 'hidden',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
              }}
            >
              {sources}
            </Box>
          </Box>
        </Box>
      </Box>
    );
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
      <BackgroundImage
        image={inHouse && houseBuilding ? houseBuilding.houseDef.background : background}
        screenEffect={inHouse && houseBuilding ? houseBuilding.houseDef.screenEffect : 'dust'}
      />
      <GameDialog
        id="compendium"
        onClose={() => dispatch(navigate('location'))}
        closeSfx="BuildingLeave"
        removePad
        title={t(buildingTypeToName.compendium)}
      >
        <GameFlowBinding flow={() => choiceFlow('inspect_compendium_material', selected ?? '', Array.from(getCompendiumMaterialNames(inventory, player.realmOverride ?? player.realm, flags)).map(name => ({ id: name, label: name, select: () => {
          setMaterialFilter('');
          setHideFullyDiscovered(false);
          setHideLowerRealm(false);
          inspectMaterial(name);
        } })))} />
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            mb: 1,
            mt: 0.5,
          }}
        >
          {/* Search and Filter UI */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              pl: 3,
            }}
          >
            <PopoverButton
              buttonStyle="icon"
              buttonContent={<Search />}
              tooltip={t('Filter materials')}
            >
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  p: 2,
                  gap: 2,
                  minWidth: '300px',
                }}
              >
                <TextField
                  label={t('Search materials')}
                  placeholder={t('Type to filter materials by name')}
                  variant="outlined"
                  size="small"
                  color="secondary"
                  autoFocus
                  value={materialFilter}
                  onChange={(e) => setMaterialFilter(e.target.value)}
                />

                <Box
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 1,
                  }}
                >
                  <Typography variant="subtitle2">{t('Filters')}</Typography>

                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <Checkbox
                      color="secondary"
                      checked={hideFullyDiscovered}
                      onChange={(e) => setHideFullyDiscovered(e.target.checked)}
                      size="small"
                    />
                    <Typography>{t('Show only materials with undiscovered recipes')}</Typography>
                  </Box>

                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                    }}
                  >
                    <Checkbox
                      color="secondary"
                      checked={hideLowerRealm}
                      onChange={(e) => setHideLowerRealm(e.target.checked)}
                      size="small"
                    />
                    <Typography>{t('Hide lower realm materials')}</Typography>
                  </Box>
                </Box>

                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                  }}
                >
                  <GameButton
                    onClick={() => {
                      setMaterialFilter('');
                      setHideFullyDiscovered(false);
                      setHideLowerRealm(false);
                      playSfx('ChangeTab');
                    }}
                  >
                    {t('Clear Filters')}
                  </GameButton>
                </Box>
              </Box>
            </PopoverButton>
            {/* Active filter chips */}
            <Box
              sx={{
                display: 'flex',
                gap: 0.5,
                flexWrap: 'wrap',
              }}
            >
              {materialFilter && (
                <Chip
                  label={t('Search: {filter}', { filter: materialFilter })}
                  size="small"
                  onDelete={() => {
                    setMaterialFilter('');
                    playSfx('ChangeTab');
                  }}
                />
              )}
              {hideFullyDiscovered && (
                <Chip
                  label={t('Hide fully discovered')}
                  size="small"
                  onDelete={() => {
                    setHideFullyDiscovered(false);
                    playSfx('ChangeTab');
                  }}
                />
              )}
              {hideLowerRealm && (
                <Chip
                  label={t('Hide lower realm')}
                  size="small"
                  onDelete={() => {
                    setHideLowerRealm(false);
                    playSfx('ChangeTab');
                  }}
                />
              )}
            </Box>
          </Box>

          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
            }}
          >
            <Box
              sx={{
                width: '30%',
                display: 'flex',
                flexDirection: 'column',
                pr: 1,
                position: 'relative',
              }}
            >
              <Box
                sx={{
                  position: 'relative',
                  flexGrow: 1,
                }}
                data-controller-region="compendium-materials"
                data-controller-axis="vertical"
              >
                <GestureGroupedVirtuoso
                  controllerRegion="compendium-materials"
                  controllerAxis="vertical"
                  controllerContainHorizontal={false}
                  ref={virtuosoRef}
                  style={{
                    width: '100%',
                    height: '100%',
                    position: 'absolute',
                  }}
                  groupCounts={getGroupedMaterials().groups.map((e) => e.count)}
                  itemContent={(index, _groupIndex) => {
                    const e = getGroupedMaterials().items[index];
                    return (
                      <TutorialWrapper elementId={recipeListItem}>
                        <Box
                          role="button"
                          data-controller-default={index === 0 ? 'true' : undefined}
                          data-controller-key={e.name}
                          aria-label={t(e.displayName ?? e.name)}
                          tabIndex={0}
                          key={e.name}
                          onClick={() => inspectMaterial(e.name)}
                          onMouseEnter={() => playSfx('Hover')}
                          style={cssVariableStyle({
                            '--afnm-compendiumscreen-226-0':
                              selected === e.name ? 'rgba(0,0,0,0.2)' : 'transparent',
                            '--afnm-compendiumscreen-226-1':
                              selected === e.name ? 'rgba(0,0,0,0.2)' : 'rgba(0,0,0,0.1)',
                          })}
                          sx={{
                            display: 'flex',
                            width: '100%',
                            mb: 0.5,
                            py: 1,
                            cursor: 'pointer',
                            background: 'var(--afnm-compendiumscreen-226-0)',

                            '&:hover': {
                              background: 'var(--afnm-compendiumscreen-226-1)',
                            },
                          }}
                        >
                          <Box
                            sx={{
                              display: 'flex',
                              m: 1,
                            }}
                          >
                            <GameTooltip
                              provider={() => (
                                <ItemTooltip
                                  item={e}
                                  equipped={undefined}
                                  entity={getPlayerCombatEntity()}
                                  craftingEntity={getPlayerCraftingEntity()}
                                  player={player}
                                />
                              )}
                            >
                              <Box>
                                <ItemComponent item={e} equipped={false} />
                              </Box>
                            </GameTooltip>
                            <Box
                              sx={{
                                ml: 1,
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'center',
                              }}
                            >
                              <Typography
                                sx={{
                                  fontSize: '120%',
                                }}
                              >
                                {t(e.name)}
                              </Typography>
                              <Typography
                                sx={{
                                  fontSize: '90%',
                                  opacity: 0.6,
                                }}
                              >
                                {t('{count} held', {
                                  count:
                                    inventory.items.find((i) => i.name === e.name)?.stacks ?? 0,
                                })}
                              </Typography>
                            </Box>
                          </Box>
                        </Box>
                      </TutorialWrapper>
                    );
                  }}
                  groupContent={(i) => {
                    const realm = getGroupedMaterials().groups[i].realm;
                    return (
                      <Box
                        sx={[
                          {
                            display: 'flex',
                            mt: 4,
                            mb: 2,
                          },
                          (theme) => ({
                            background: getSeparatorBackground(theme),
                            mx: 2,
                          }),
                        ]}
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
                    );
                  }}
                />
              </Box>
            </Box>
            <Box
              sx={{
                width: '70%',
                height: '100%',
                position: 'relative',
              }}
            >
              <Box
                sx={{
                  position: 'absolute',
                  width: '100%',
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                {createSelected()}
              </Box>
            </Box>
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
