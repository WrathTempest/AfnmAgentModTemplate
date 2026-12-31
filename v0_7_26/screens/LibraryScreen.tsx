import { addMetric } from '../util/playerMetrics';
import { GameFlowBinding } from '../mcp/GameFlowBinding';
import { choiceFlow } from '../mcp/choiceFlow';
import { cssVariableStyle } from '../util/inlineStyles';
import { Box, Typography } from '@mui/material';
import { GameDialog } from '../components/game/GameDialog';
import PlayerComponent from '../components/game/PlayerComponent';
import BackgroundImage from '../components/mui/BackgroundImage';
import { navigate } from '../store/slices/screenSlice';
import { getGlobalLanguage, t } from '../util/translation';
import { useDiscordPresence } from '../components/hooks/useDiscordPresence';

import background from '../assets/screens/library/background.png';
import { useDispatch, useSelector } from 'react-redux';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import type { RootState } from '../store';
import { locationMap } from '../data/locations/locations';
import React, { ReactNode, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { LibraryBook, LibraryBookCategory, LibraryBuilding } from '../types/location';
import { useGameFlags } from '../components/hooks/useGameFlags';
import { evalExp } from '../util/evalExpNoFloor';
import { ResponsiveTypography } from '../components/mui/ResponsiveTypography';
import Prando from 'prando';
import { Details, Diversity2 } from '@mui/icons-material';
import { parseTooltipLine } from '../components/tooltip/tooltipUtils';
import { useKeybinding } from '../components/hooks/keybinding/useKeybinding';
import { GameDialogDepthContext } from '../components/game/GameDialogDepthContext';

import woodPattern from '../assets/screens/library/wood-pattern.png';
import bookPattern from '../assets/screens/library/book-pattern.png';
import { safeUrlEncode } from '../util/safeUrlEncode';

interface CategoryComponentProps {
  category: LibraryBookCategory;
  setSelectedBook: (book: LibraryBook) => void;
}

interface LibraryBookDetailProps {
  book: LibraryBook;
}

const LibraryBookDetail: React.FC<LibraryBookDetailProps> = ({ book }) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const dialog = React.useContext(GameDialogDepthContext);

  useKeybinding(dialog?.priority ?? 0.1, {
    ArrowUp: () => scrollRef.current?.scrollBy({ top: -80 }),
    ArrowDown: () => scrollRef.current?.scrollBy({ top: 80 }),
  });

  return (
    <>
      <Typography
        sx={{
          textAlign: 'center',
          fontSize: '200%',
          mt: '-10px',
          opacity: 0.7,
        }}
      >
        {t('By {author}', { author: book.author })}
      </Typography>
      <Box
        sx={{
          flexGrow: 1,
          position: 'relative',
          mt: 2,
        }}
      >
        <Box
          ref={scrollRef}
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            overflowY: 'auto',
          }}
        >
          <Typography
            sx={{
              fontSize: '150%',
              whiteSpace: 'pre-line',
              mr: 2,
            }}
          >
            {parseTooltipLine(t(book.contents))}
          </Typography>
          <Box
            sx={{
              minHeight: '100px',
            }}
          />
        </Box>
      </Box>
    </>
  );
};

const CategoryComponent: React.FC<CategoryComponentProps> = (props) => {
  const playSfx = usePlaySfx();
  const divRef = useRef<HTMLDivElement>(null);
  const [layout, setLayout] = useState<(LibraryBook | undefined)[]>([]);

  const verticalTitles = /^(zh|ja)(-|$)/i.test(getGlobalLanguage());
  const rng = new Prando(props.category.name);
  const createGenericBook = () => {
    const createGenericSpine = () => {
      const gold = '#d97d0d';

      return (
        <>
          <Box
            style={{
              background: gold,
            }}
            sx={{
              width: '1px',
            }}
          />
          <Box
            sx={{
              width: '1px',
            }}
          />
          <Box
            style={{
              background: gold,
            }}
            sx={{
              width: '1px',
            }}
          />
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box
              style={{
                background: gold,
              }}
              sx={{
                height: '1px',
              }}
            />
            <Box
              sx={{
                height: '1px',
              }}
            />
            <Box
              style={{
                background: gold,
              }}
              sx={{
                height: '1px',
              }}
            />
            <Box
              sx={{
                display: 'flex',
                flexGrow: 1,
              }}
            >
              <Diversity2
                sx={{
                  transform: 'rotate3d(0,0,1,0.25turn)',
                  color: 'var(--afnm-ring-libraryscreen-8-0)',
                  alignSelf: 'center',
                  ml: '-3px',
                  width: '20px',
                  height: '20px',
                }}
                style={cssVariableStyle({
                  '--afnm-ring-libraryscreen-8-0': gold,
                })}
              />
              <Box
                sx={{
                  flexGrow: 1,
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <Box
                  sx={{
                    flexGrow: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                  }}
                ></Box>
                <Box
                  sx={{
                    display: 'flex',
                  }}
                >
                  <Box
                    style={{
                      background: gold,
                    }}
                    sx={{
                      flexGrow: 1,
                      height: '1px',
                    }}
                  />
                  <Box
                    sx={{
                      width: '20px',
                      height: '0px',
                      position: 'relative',
                    }}
                  >
                    <Details
                      sx={{
                        top: 0,
                        left: 0,
                        position: 'absolute',
                        transform:
                          'translate3d(0, -50%, 0) rotate3d(0,0,1,-0.25turn) scale3d(0.5,1.4,1)',
                        color: 'var(--afnm-ring-libraryscreen-14-0)',
                        alignSelf: 'center',
                        width: '100%',
                      }}
                      style={cssVariableStyle({
                        '--afnm-ring-libraryscreen-14-0': gold,
                      })}
                    />
                  </Box>
                  <Box
                    sx={{
                      width: '20px',
                      height: '0px',
                      position: 'relative',
                    }}
                  >
                    <Details
                      sx={{
                        top: 0,
                        left: 0,
                        position: 'absolute',
                        transform:
                          'translate3d(0, -50%, 0) rotate3d(0,0,1,0.25turn) scale3d(0.5,1.4,1)',
                        color: 'var(--afnm-ring-libraryscreen-16-0)',
                        alignSelf: 'center',
                        width: '100%',
                      }}
                      style={cssVariableStyle({
                        '--afnm-ring-libraryscreen-16-0': gold,
                      })}
                    />
                  </Box>
                  <Box
                    style={{
                      background: gold,
                    }}
                    sx={{
                      flexGrow: 1,
                      height: '1px',
                    }}
                  />
                </Box>
                <Box
                  sx={{
                    flexGrow: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                  }}
                ></Box>
              </Box>
              <Diversity2
                sx={{
                  transform: 'rotate3d(0,0,1,-0.25turn)',
                  color: 'var(--afnm-ring-libraryscreen-19-0)',
                  alignSelf: 'center',
                  mr: '-3px',
                  width: '20px',
                  height: '20px',
                }}
                style={cssVariableStyle({
                  '--afnm-ring-libraryscreen-19-0': gold,
                })}
              />
            </Box>
            <Box
              style={{
                background: gold,
              }}
              sx={{
                height: '1px',
              }}
            />
            <Box
              sx={{
                height: '1px',
              }}
            />
            <Box
              style={{
                background: gold,
              }}
              sx={{
                height: '1px',
              }}
            />
          </Box>
          <Box
            style={{
              background: gold,
            }}
            sx={{
              width: '1px',
            }}
          />
          <Box
            sx={{
              width: '1px',
            }}
          />
          <Box
            style={{
              background: gold,
            }}
            sx={{
              width: '1px',
            }}
          />
        </>
      );
    };

    const height = rng.next(220, 250);

    return (
      <Box
        style={{
          background: `hsl(${rng.nextInt(0, 150)}, ${rng.nextInt(25, 45)}%, ${rng.nextInt(10, 20)}%)`,
          height: `${height}px`,
        }}
        sx={{
          alignSelf: 'end',
          width: '50px',
          position: 'relative',
          border: '3px outset black',
          borderRadius: '5px',
        }}
      >
        <Box
          style={{
            backgroundImage: `url(${safeUrlEncode(bookPattern)})`,
          }}
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            top: 0,
            left: 0,
            opacity: 0.2,
          }}
        />
        <Box
          style={{
            width: `${height}px`,
          }}
          sx={{
            top: 0,
            left: '100%',
            position: 'absolute',
            height: '50px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            transform: 'rotate3d(0,0,1,0.25turn) translate3d(0,-1.5px,0)',
            transformOrigin: 'top left',
            border: '3px solid transparent',
            borderRadius: '5px',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexGrow: 1,
              pr: '5px',
              py: '2px',
              boxShadow: 'inset 0 8px 26px -10px black, inset 0 -8px 26px -10px black',
            }}
          >
            {createGenericSpine()}
          </Box>
        </Box>
      </Box>
    );
  };

  const createBook = (book: LibraryBook): ReactNode => {
    const rng = new Prando(t(book.title));

    const height = rng.next(350, 400);

    const title = (
      <ResponsiveTypography
        noWrap
        multiline={verticalTitles}
        fontSize="120%"
        sx={{
          alignSelf: 'center',
          textAlign: 'center',
          color: '#ffe573',
          mx: 1,
          ...(verticalTitles && { writingMode: 'vertical-rl', height: 'max-content' }),
          textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
        }}
      >
        {t(book.title)}
      </ResponsiveTypography>
    );

    const createSpine = () => {
      const gold = '#fcba03';

      return (
        <>
          <Box
            style={{
              background: gold,
            }}
            sx={{
              width: '1px',
            }}
          />
          <Box
            sx={{
              width: '1px',
            }}
          />
          <Box
            style={{
              background: gold,
            }}
            sx={{
              width: '1px',
            }}
          />
          <Box
            sx={{
              flexGrow: 1,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box
              style={{
                background: gold,
              }}
              sx={{
                height: '1px',
              }}
            />
            <Box
              sx={{
                height: '1px',
              }}
            />
            <Box
              style={{
                background: gold,
              }}
              sx={{
                height: '1px',
              }}
            />
            <Box
              sx={{
                display: 'flex',
                flexGrow: 1,
              }}
            >
              <Diversity2
                sx={{
                  transform: 'rotate3d(0,0,1,0.25turn)',
                  color: 'var(--afnm-ring-libraryscreen-38-0)',
                  alignSelf: 'center',
                  ml: '-3px',
                  width: '40px',
                  height: '40px',
                }}
                style={cssVariableStyle({
                  '--afnm-ring-libraryscreen-38-0': gold,
                })}
              />
              <Box
                sx={{
                  flexGrow: 1,
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <Box
                  sx={{
                    flexGrow: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center',
                    position: 'relative',
                  }}
                >
                  {!verticalTitles && title}
                </Box>
              </Box>
              <Diversity2
                sx={{
                  transform: 'rotate3d(0,0,1,-0.25turn)',
                  color: 'var(--afnm-ring-libraryscreen-42-0)',
                  alignSelf: 'center',
                  mr: '-3px',
                  width: '40px',
                  height: '40px',
                }}
                style={cssVariableStyle({
                  '--afnm-ring-libraryscreen-42-0': gold,
                })}
              />
            </Box>
            <Box
              style={{
                background: gold,
              }}
              sx={{
                height: '1px',
              }}
            />
            <Box
              sx={{
                height: '1px',
              }}
            />
            <Box
              style={{
                background: gold,
              }}
              sx={{
                height: '1px',
              }}
            />
          </Box>
          <Box
            style={{
              background: gold,
            }}
            sx={{
              width: '1px',
            }}
          />
          <Box
            sx={{
              width: '1px',
            }}
          />
          <Box
            style={{
              background: gold,
            }}
            sx={{
              width: '1px',
            }}
          />
        </>
      );
    };

    return (
      <>
        <Box
          role="button"
          tabIndex={0}
          onClick={() => {
            props.setSelectedBook(book);
            playSfx('ChangeTab');
          }}
          onMouseEnter={() => {
            playSfx('Hover');
          }}
          style={{
            height: `${height}px`,
          }}
          sx={{
            alignSelf: 'end',
            width: '75px',
            position: 'relative',
            overflow: 'hidden',
            background: `#2e2b24`,
            border: '3px outset black',
            borderRadius: '5px',
            cursor: 'pointer',
            '&:hover': { background: '#474237' },
          }}
        >
          <Box
            style={{
              backgroundImage: `url(${safeUrlEncode(bookPattern)})`,
            }}
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              top: 0,
              left: 0,
              opacity: 0.1,
            }}
          />
          <Box
            style={{
              width: `${height}px`,
            }}
            sx={{
              top: 0,
              left: '100%',
              position: 'absolute',
              height: '75px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              transform: 'rotate3d(0,0,1,0.25turn) translate3d(0,-1.5px,0)',
              transformOrigin: 'top left',
              border: '3px solid transparent',
              borderRadius: '5px',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexGrow: 1,
                pr: '5px',
                py: '2px',
                boxShadow: 'inset 0 8px 36px -10px black, inset 0 -8px 36px -10px black',
              }}
            >
              {createSpine()}
            </Box>
          </Box>
          {verticalTitles && (
            <Box sx={{ position: 'absolute', inset: '44px 0', pointerEvents: 'none' }}>
              {title}
            </Box>
          )}
        </Box>
      </>
    );
  };

  const updateLayout = (width: number) => {
    const newLayout: (LibraryBook | undefined)[] = [];

    const genericBookWidth = 50;
    const bookWidth = 75;

    const rng = new Prando(props.category.name);

    const splitWidth = width / props.category.books.length;
    const genericWidth = splitWidth - bookWidth;
    const genericBooks = Math.floor(genericWidth / genericBookWidth);

    for (const book of props.category.books) {
      const preBooks = rng.nextInt(0, genericBooks - 1);
      const postBooks = genericBooks - preBooks;

      for (let i = 0; i < preBooks; i++) {
        newLayout.push(undefined);
      }

      newLayout.push(book);

      for (let i = 0; i < postBooks; i++) {
        newLayout.push(undefined);
      }
    }

    if (newLayout.map((e) => e?.title).join(',') !== layout.map((e) => e?.title).join(',')) {
      setLayout(newLayout);
    }
  };

  useLayoutEffect(() => {
    if (divRef.current) {
      const nw = divRef.current.getBoundingClientRect().width;
      if (nw > 0) {
        updateLayout(nw);
      }
    }
  });

  return (
    <>
      <Box
        ref={divRef}
        sx={{
          width: '100%',
          height: '400px',
          minHeight: '400px',
          position: 'relative',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          {layout.map((e, _i) => (e ? createBook(e) : createGenericBook()))}
        </Box>
      </Box>
      <Box
        sx={{
          position: 'relative',
          width: '100%',
          minHeight: '60px',
          background: '#4f2500',
          border: '3px outset #1a0b00',
          borderRadius: '5px',
        }}
      >
        <Box
          style={{
            backgroundImage: `url(${safeUrlEncode(woodPattern)})`,
          }}
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            top: 0,
            left: 0,
            opacity: 0.2,
            backgroundColor: '#4f2500',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <Box
            sx={{
              position: 'relative',
              background: '#ffd664ff',
              border: '3px outset goldenrod',
              borderRadius: '10px',
              overflow: 'hidden',
            }}
          >
            <Box
              sx={{
                position: 'absolute',
                height: '400%',
                width: '20px',
                top: '-170%',
                right: '40px',
                background: '#fffbb5',
                transform: 'rotate3d(0,0,1,-0.2turn)',
                opacity: 0.3,
              }}
            />
            <Typography
              sx={{
                fontSize: '200%',
                fontWeight: 600,
                mx: 2,
                color: '#4a3a1a',
                textShadow: '1px 1px 1px rgba(255, 255, 255, 0.8)',
              }}
            >
              {t(props.category.name)}
            </Typography>
          </Box>
        </Box>
      </Box>
    </>
  );
};

export const LibraryScreen: React.FC = () => {
  const dispatch = useDispatch();

  useDiscordPresence(t('Reading books'));

  const locationName = useSelector((state: RootState) => state.location.current);
  const location = locationMap[locationName];

  const building = location.buildings?.find((e) => e.kind === 'library') as LibraryBuilding;
  const flags = useGameFlags();

  const [selectedBook, setSelectedBook] = useState<LibraryBook | undefined>(undefined);
  const openBook = (book: LibraryBook) => {
    if (selectedBook === book) return;
    addMetric('libraryBooksOpened/' + book.title);
    setSelectedBook(book);
  };

  useEffect(() => {
    if (!building) {
      dispatch(navigate('location'));
    }
  }, [building]);

  const categoriesSorted = useMemo(() => {
    const categories = building?.categories
      .filter((e) => evalExp(e.condition, flags.flags))
      .map((e) => ({
        ...e,
        books: e.books
          .filter((e) => !e.condition || evalExp(e.condition, flags.flags))
          .sort((a, b) => t(a.title).localeCompare(t(b.title))),
      }));

    categories?.sort((a, b) => a.name.localeCompare(b.name));
    return categories;
  }, [building?.categories, flags.flagsJSON]);

  if (!building || !categoriesSorted) {
    return null;
  }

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
        id="library"
        onClose={() => {
          dispatch(navigate('location'));
        }}
        closeSfx={'BuildingLeave'}
        title={t(building.title)}
        removePad
      >
        <GameFlowBinding flow={() => choiceFlow('read_library_book', selectedBook ? t(selectedBook.title) : '', categoriesSorted.flatMap(category => category.books.map(book => ({ id: category.name + '/' + book.title, label: t(book.title) + ' (' + t(category.name) + ')', select: () => openBook(book) }))))} />
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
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
                display: 'flex',
                flexDirection: 'column',
                overflowY: 'auto',
              }}
            >
              {categoriesSorted.map((category) => (
                <CategoryComponent category={category} setSelectedBook={openBook} />
              ))}
              <Box
                sx={{
                  minHeight: '100px',
                }}
              />
              <Box
                sx={{
                  flexGrow: 1,
                }}
              />
            </Box>
          </Box>
          {selectedBook && (
            <GameDialog
              id="library-book-detail"
              onClose={() => setSelectedBook(undefined)}
              showBackdrop
              width="md"
              title={t(selectedBook.title)}
            >
              <Box
                sx={{
                  flexGrow: 1,
                  display: 'flex',
                  flexDirection: 'column',
                  mt: 2,
                }}
              >
                <LibraryBookDetail book={selectedBook} />
              </Box>
            </GameDialog>
          )}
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
