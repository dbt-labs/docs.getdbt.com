import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import Hero from '@site/src/components/hero';
import SearchInput from '@site/src/components/searchInput';
import getSvgIcon from '@site/src/utils/get-svg-icon';
import { Swiper, SwiperSlide } from 'swiper/react';
import { A11y } from 'swiper/modules';
import 'swiper/css';
import styles from './styles.module.css';
import {
  GROUPS,
  LEVELS,
  PLATFORMS,
  START_TILES,
  VERSIONS,
} from './config';

// Variant B of the guides index page (layout experiment).
// Search on top, then quickstart tiles for new readers and one row of small
// guide cards per topic that swipes sideways. A search or filter shows the
// matching guides as the same cards in a grid. Filters sit in a sidebar, as on the current page.

const TITLE = 'Guides';
const INTRO =
  'dbt turns raw warehouse data into trusted data products. These step-by-step guides help you get started on the dbt platform or locally with dbt v2, then build, test, and deploy your project.';

// Cards that fit in one topic row on a wide screen.
const ROW_SIZE = 3;

const URL_PARAMS = {
  level: 'level',
  topic: 'topic',
  platform: 'platform',
  version: 'dbt',
};

// Favorites live in the browser, under the same key the current guides page
// and each guide's own star use, so a starred guide is starred everywhere.
const FAVORITES_KEY = 'favoriteGuides';
const FavoritesContext = createContext(null);

const readFavorites = () => {
  try {
    const stored = JSON.parse(localStorage.getItem(FAVORITES_KEY) || '[]');
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
};

const readParam = (key) => {
  if (typeof window === 'undefined') return [];
  const value = new URLSearchParams(window.location.search).get(key);
  return value ? value.split(',').filter(Boolean) : [];
};

// One group of checkboxes. With `limit`, only the first few options show until
// the reader asks for more, so a long list doesn't crowd the sidebar.
function FilterGroup({ legend, options, selected, counts, onToggle, limit }) {
  const [expanded, setExpanded] = useState(false);
  const extra = limit ? options.length - limit : 0;
  // Never hide a ticked box.
  const hiddenSelected =
    extra > 0 && options.slice(limit).some(({ value }) => selected.includes(value));
  const showAll = extra <= 0 || expanded || hiddenSelected;
  const visible = showAll ? options : options.slice(0, limit);

  return (
    <fieldset className={styles.filterGroup}>
      <legend className={styles.filterLegend}>{legend}</legend>
      <div className={styles.filterOptions}>
        {visible.map(({ value, label }) => (
          <label key={value} className={styles.filterOption}>
            <input
              type="checkbox"
              checked={selected.includes(value)}
              onChange={() => onToggle(value)}
            />
            <span className={styles.filterName}>{label}</span>
            <span className={styles.filterCount}>{counts[value] || 0}</span>
          </label>
        ))}
      </div>
      {extra > 0 && !hiddenSelected && (
        <button
          type="button"
          className={styles.textButton}
          aria-expanded={expanded}
          onClick={() => setExpanded((open) => !open)}
        >
          {expanded ? 'Show fewer' : `Show ${extra} more`}
        </button>
      )}
    </fieldset>
  );
}

// One guide as a small card. Topics and search or filter results both use it,
// so a guide looks the same wherever it shows up.
function GuideCard({ guide, band }) {
  const favorites = useContext(FavoritesContext);
  const isFavorite = favorites.ids.includes(guide.id);

  return (
    <div className={styles.cardWrap}>
      <Link
        to={`/guides/${guide.id}`}
        className={styles.card}
        data-guides-band={band}
      >
        <span className={styles.cardTitle}>{guide.title}</span>
        {guide.description && (
          <span className={styles.cardText}>{guide.description}</span>
        )}
        {guide.level && <span className={styles.level}>{guide.level}</span>}
      </Link>
      {/* Sits beside the link, not inside it, so the star is its own button. */}
      <button
        type="button"
        className={`${styles.favorite} ${isFavorite ? styles.favorited : ''}`}
        aria-pressed={isFavorite}
        aria-label={
          isFavorite
            ? `Remove ${guide.title} from favorites`
            : `Add ${guide.title} to favorites`
        }
        onClick={() => favorites.toggle(guide.id)}
      >
        {getSvgIcon('fa-star')}
      </button>
    </div>
  );
}

// One topic: a heading and one row of guide cards. Topics with more cards
// than fit swipe sideways, or move with the arrow buttons, so the page stays
// short. Uses Swiper, like the site's other carousels.
function TopicSection({ section, onViewAll }) {
  const [swiper, setSwiper] = useState(null);
  const [edges, setEdges] = useState({ start: true, end: true });

  const syncEdges = (instance) =>
    setEdges({ start: instance.isBeginning, end: instance.isEnd });

  const canMove = !(edges.start && edges.end);
  const Heading = section.heading || 'h3';

  return (
    <div className={styles.topic} id={`guides-topic-${section.key}`}>
      <div className={styles.topicHeader}>
        <div>
          <Heading>{section.title}</Heading>
          {section.blurb && <p className={styles.topicBlurb}>{section.blurb}</p>}
        </div>
        <div className={styles.topicNav}>
          {onViewAll && section.guides.length > ROW_SIZE && (
            <button
              type="button"
              className={styles.textButton}
              onClick={onViewAll}
              aria-label={`View all ${section.guides.length} ${section.title} guides`}
            >
              View all {section.guides.length}
            </button>
          )}
          {canMove && (
            <>
              <button
                type="button"
                className={styles.arrow}
                aria-label={`Previous ${section.title} guides`}
                disabled={edges.start}
                onClick={() => swiper?.slidePrev()}
              >
                <span aria-hidden="true">&larr;</span>
              </button>
              <button
                type="button"
                className={styles.arrow}
                aria-label={`Next ${section.title} guides`}
                disabled={edges.end}
                onClick={() => swiper?.slideNext()}
              >
                <span aria-hidden="true">&rarr;</span>
              </button>
            </>
          )}
        </div>
      </div>
      <Swiper
        className={styles.row}
        modules={[A11y]}
        spaceBetween={12}
        // A sliver of the next card shows on small screens as a hint to swipe.
        slidesPerView={1.15}
        breakpoints={{
          640: { slidesPerView: 2.15, slidesPerGroup: 2 },
          997: { slidesPerView: ROW_SIZE, slidesPerGroup: ROW_SIZE },
        }}
        onSwiper={(instance) => {
          setSwiper(instance);
          syncEdges(instance);
        }}
        onSlideChange={syncEdges}
        onReachBeginning={syncEdges}
        onReachEnd={syncEdges}
        onFromEdge={syncEdges}
        onBreakpoint={syncEdges}
        onResize={syncEdges}
      >
        {section.guides.map((guide) => (
          <SwiperSlide key={guide.id} className={styles.slide}>
            <GuideCard guide={guide} band={section.band || 'all'} />
          </SwiperSlide>
        ))}
      </Swiper>
    </div>
  );
}

function GuidesVariantB({ quickstartData }) {
  const { siteConfig } = useDocusaurusContext();
  const metaTitle = `${TITLE}${siteConfig?.title ? ` | ${siteConfig.title}` : ''}`;

  const [search, setSearch] = useState('');
  const [levels, setLevels] = useState([]);
  const [topics, setTopics] = useState([]);
  const [platforms, setPlatforms] = useState([]);
  const [versions, setVersions] = useState([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState([]);

  // Favorites are read after load, since the server has no browser storage.
  useEffect(() => {
    setFavoriteIds(readFavorites());
  }, []);

  const favoritesValue = useMemo(
    () => ({
      ids: favoriteIds,
      toggle: (id) => {
        // Start from storage, in case another tab changed it.
        const stored = readFavorites();
        const next = stored.includes(id)
          ? stored.filter((item) => item !== id)
          : [...stored, id];
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
        setFavoriteIds(next);
      },
    }),
    [favoriteIds]
  );

  // Normalize guide data once. Group, topics, and order come from each
  // guide's own frontmatter: guide_group, guide_platforms,
  // guide_dbt_versions, guide_order.
  const guides = useMemo(() => {
    const groupKeys = GROUPS.map((group) => group.key);
    return (
      quickstartData
        // Skip files without an id, like the page's own _config.md.
        .filter(({ data }) => data?.id)
        .map(({ data }) => ({
          id: data.id,
          title: data.title,
          description: data.description || data.hoverSnippet || '',
          level: data.level || '',
          // A missing or unknown group lands in "More guides".
          group: groupKeys.includes(data.guide_group) ? data.guide_group : 'other',
          platforms: Array.isArray(data.guide_platforms) ? data.guide_platforms : [],
          versions: Array.isArray(data.guide_dbt_versions)
            ? data.guide_dbt_versions
            : [],
          // No order means last in the group.
          order: data.guide_order ?? Number.MAX_SAFE_INTEGER,
        }))
        .sort(
          (a, b) =>
            groupKeys.indexOf(a.group) - groupKeys.indexOf(b.group) ||
            a.order - b.order
        )
    );
  }, [quickstartData]);

  const byId = useMemo(
    () => Object.fromEntries(guides.map((guide) => [guide.id, guide])),
    [guides]
  );

  const counts = useMemo(() => {
    const tally = { level: {}, topic: {}, platform: {}, version: {} };
    const add = (bucket, value) => {
      bucket[value] = (bucket[value] || 0) + 1;
    };
    guides.forEach((guide) => {
      add(tally.level, guide.level);
      add(tally.topic, guide.group);
      guide.platforms.forEach((value) => add(tally.platform, value));
      guide.versions.forEach((value) => add(tally.version, value));
    });
    return tally;
  }, [guides]);

  // Filter options. Only options with at least one guide show.
  const options = useMemo(() => {
    const plain = (values, bucket) =>
      values
        .filter((value) => bucket[value])
        .map((value) => ({ value, label: value }));
    const extraPlatforms = Object.keys(counts.platform)
      .filter((value) => !PLATFORMS.includes(value))
      .sort();
    return {
      level: plain(LEVELS, counts.level),
      // The Topic filter uses the same groups as the rows on the page.
      topic: GROUPS.filter((group) => counts.topic[group.key]).map((group) => ({
        value: group.key,
        label: group.title,
      })),
      platform: plain([...PLATFORMS, ...extraPlatforms], counts.platform),
      version: plain(VERSIONS, counts.version),
    };
  }, [counts]);

  // Read filters from the URL on load so filtered views can be shared.
  useEffect(() => {
    const read = (key) => {
      const allowed = options[key].map((option) => option.value);
      return readParam(URL_PARAMS[key]).filter((value) => allowed.includes(value));
    };
    setLevels(read('level'));
    setTopics(read('topic'));
    setPlatforms(read('platform'));
    setVersions(read('version'));
    // Runs once on load.
  }, []);

  // Keep the URL in sync with the selected filters.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const selected = { level: levels, topic: topics, platform: platforms, version: versions };
    Object.entries(URL_PARAMS).forEach(([key, param]) => {
      params.delete(param);
      if (selected[key].length) params.set(param, selected[key].join(','));
    });
    const query = params.toString();
    const next = `${window.location.pathname}${query ? `?${query}` : ''}`;
    if (next !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState({}, '', next);
    }
  }, [levels, topics, platforms, versions]);

  // A guide shows when it matches every filter that has a box ticked.
  const shown = useMemo(() => {
    const term = search.trim().toLowerCase();
    const matches = (selected, values) =>
      selected.length === 0 || values.some((value) => selected.includes(value));
    return guides.filter(
      (guide) =>
        (!term ||
          `${guide.title} ${guide.description}`.toLowerCase().includes(term)) &&
        matches(levels, [guide.level]) &&
        matches(topics, [guide.group]) &&
        matches(platforms, guide.platforms) &&
        matches(versions, guide.versions)
    );
  }, [guides, search, levels, topics, platforms, versions]);

  // Topic rows, in each guide's own guide_order.
  const sections = GROUPS.map((group) => ({
    ...group,
    guides: guides.filter((guide) => guide.group === group.key),
  })).filter((section) => section.guides.length > 0);

  // Starred guides, newest first, as a row above everything else.
  const favoriteGuides = [...favoriteIds]
    .reverse()
    .map((id) => byId[id])
    .filter(Boolean);

  // "View all" on a topic row: tick that topic so its guides show as a grid.
  const viewAll = (key) => {
    setTopics([key]);
    document
      .getElementById('guides-page')
      ?.scrollIntoView({ block: 'start' });
  };

  const toggle = (setter) => (value) =>
    setter((current) =>
      current.includes(value)
        ? current.filter((item) => item !== value)
        : [...current, value]
    );

  const clearAll = () => {
    setSearch('');
    setLevels([]);
    setTopics([]);
    setPlatforms([]);
    setVersions([]);
  };

  const activeFilters =
    levels.length + topics.length + platforms.length + versions.length;
  const hasFilters = Boolean(search.trim()) || activeFilters > 0;

  return (
    <Layout>
      <Head>
        <title>{metaTitle}</title>
        <meta property="og:title" content={metaTitle} />
        <meta property="og:description" content={INTRO} />
        {/* Experiment page: keep it out of search engines and point to the real page. */}
        <meta name="robots" content="noindex, nofollow" />
        <link rel="canonical" href={`${siteConfig.url}/guides`} />
      </Head>

      {/* Same hero and search box as the current guides page. */}
      <Hero
        heading={TITLE}
        subheading={INTRO}
        showGraphic={false}
        customStyles={{ marginBottom: 0, minHeight: 0 }}
        classNames={styles.hero}
        lightBackground={true}
      >
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search guides..."
          classNames={styles.search}
          aria-label="Search guides"
        />
      </Hero>

      <div id="guides-page" className={`${styles.container} ${styles.page}`}>
        {/* Filters sit beside the guides. On small screens they fold behind a button. */}
        <aside className={styles.filters} aria-label="Filters">
          <div className={styles.filtersHeader}>
            <h2>Filter by</h2>
            <button
              type="button"
              className={`${styles.button} ${styles.filtersToggle}`}
              aria-expanded={filtersOpen}
              aria-controls="guides-filters"
              onClick={() => setFiltersOpen((open) => !open)}
            >
              {filtersOpen ? 'Hide filters' : 'Show filters'}
              {activeFilters > 0 ? ` (${activeFilters})` : ''}
            </button>
          </div>
          <div
            id="guides-filters"
            className={`${styles.filtersBody} ${filtersOpen ? styles.filtersBodyOpen : ''}`}
          >
            <FilterGroup
              legend="Level"
              options={options.level}
              selected={levels}
              counts={counts.level}
              onToggle={toggle(setLevels)}
            />
            <FilterGroup
              legend="Topic"
              options={options.topic}
              selected={topics}
              counts={counts.topic}
              onToggle={toggle(setTopics)}
            />
            <FilterGroup
              legend="dbt version"
              options={options.version}
              selected={versions}
              counts={counts.version}
              onToggle={toggle(setVersions)}
            />
            <FilterGroup
              legend="Data platform"
              options={options.platform}
              selected={platforms}
              counts={counts.platform}
              onToggle={toggle(setPlatforms)}
              limit={3}
            />
            <button
              type="button"
              className={styles.button}
              onClick={clearAll}
              disabled={!hasFilters}
            >
              Clear all filters
            </button>
          </div>
        </aside>

        <FavoritesContext.Provider value={favoritesValue}>
        <div className={styles.main}>
        {hasFilters ? (
          <section aria-labelledby="guides-results">
            <h2 id="guides-results" className={styles.resultCount} aria-live="polite">
              Showing {shown.length} of {guides.length} guides
            </h2>
            {shown.length === 0 ? (
              <p>No guides match. Clear a filter or try a different search.</p>
            ) : (
              <ul className={styles.cards}>
                {shown.map((guide) => (
                  <li key={guide.id}>
                    <GuideCard guide={guide} band="results" />
                  </li>
                ))}
              </ul>
            )}
          </section>
        ) : (
          <>
            {favoriteGuides.length > 0 && (
              <section aria-label="Your favorites">
                <TopicSection
                  // A new row when the list changes, so the swiper starts fresh.
                  key={favoriteGuides.map((guide) => guide.id).join(',')}
                  section={{
                    key: 'favorites',
                    title: 'Your favorites',
                    blurb: 'Guides you starred. Select a star again to remove it.',
                    heading: 'h2',
                    band: 'favorites',
                    guides: favoriteGuides,
                  }}
                />
              </section>
            )}

            <section className={styles.startBand} aria-labelledby="guides-start">
              <h2 id="guides-start">New to dbt? Pick a quickstart</h2>
              <div className={styles.tiles}>
                {START_TILES.filter((tile) => byId[tile.id]).map((tile) => (
                  <Link
                    key={tile.id}
                    to={`/guides/${tile.id}`}
                    className={styles.tile}
                    data-guides-band="start"
                  >
                    <span className={styles.tileName}>{tile.name}</span>
                    <span className={styles.tileNote}>{tile.note}</span>
                  </Link>
                ))}
              </div>
            </section>

            <section aria-labelledby="guides-topics">
              <h2 id="guides-topics" className={styles.topicsHeading}>
                Browse by topic
              </h2>
              <div className={styles.topics}>
                {sections.map((section) => (
                  <TopicSection
                    key={section.key}
                    section={section}
                    onViewAll={() => viewAll(section.key)}
                  />
                ))}
              </div>
            </section>
          </>
        )}
        </div>
        </FavoritesContext.Provider>
      </div>
    </Layout>
  );
}

export default GuidesVariantB;
