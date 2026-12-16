import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Head from '@docusaurus/Head';
import Link from '@docusaurus/Link';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import Layout from '@theme/Layout';
import styles from './styles.module.css';
import {
  GROUPS,
  GUIDE_META,
  LEVELS,
  START_TILES,
  TOPICS,
} from './config';

// Variant B of the guides index page (layout experiment).
// Three bands: start (top quickstarts), jump to a topic (built from the groups),
// and browse by topic (filters, search, and one swipeable row of cards per topic).

const TITLE = 'Guides';
const INTRO = 'Step-by-step walkthroughs for getting real things done with dbt.';

const URL_PARAMS = { level: 'level', topic: 'topic' };

const readParam = (key) => {
  if (typeof window === 'undefined') return [];
  const value = new URLSearchParams(window.location.search).get(key);
  return value ? value.split(',').filter(Boolean) : [];
};

function FilterGroup({ legend, options, selected, counts, onToggle }) {
  return (
    <fieldset className={styles.filterGroup}>
      <legend className={styles.filterLegend}>{legend}</legend>
      {options.map((option) => (
        <label key={option} className={styles.filterOption}>
          <input
            type="checkbox"
            checked={selected.includes(option)}
            onChange={() => onToggle(option)}
          />
          <span className={styles.filterName}>{option}</span>
          <span className={styles.filterCount}>{counts[option] || 0}</span>
        </label>
      ))}
    </fieldset>
  );
}

function GuideCard({ guide }) {
  return (
    <Link to={`/guides/${guide.id}`} className={styles.card} data-guides-band="all">
      <span className={styles.cardMeta}>
        {guide.level && <span className={styles.level}>{guide.level}</span>}
        {guide.topics[0] && <span className={styles.cardTopic}>{guide.topics[0]}</span>}
      </span>
      <span className={styles.cardTitle}>{guide.title}</span>
      {guide.description && (
        <span className={styles.cardDescription}>{guide.description}</span>
      )}
      <span className={styles.cardCta} aria-hidden="true">
        Open guide →
      </span>
    </Link>
  );
}

// One topic: a row of cards you can swipe, scroll, or page with the arrows.
// "See all" opens the row into a grid so nothing stays hidden behind the swipe.
function TopicRow({ section, expanded, forced, onToggle }) {
  const trackRef = useRef(null);
  const [edges, setEdges] = useState({ prev: false, next: false });

  const measure = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;
    const max = track.scrollWidth - track.clientWidth;
    setEdges({ prev: track.scrollLeft > 4, next: track.scrollLeft < max - 4 });
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure, expanded, section.guides.length]);

  const page = (direction) => {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({ left: direction * track.clientWidth * 0.9, behavior: 'smooth' });
  };

  const scrollable = !expanded && (edges.prev || edges.next);

  return (
    <div className={styles.section} id={`guides-topic-${section.key}`}>
      <div className={styles.sectionHeader}>
        <div>
          <h3>
            {section.title}{' '}
            <span className={styles.sectionCount}>({section.guides.length})</span>
          </h3>
          {section.blurb && <p>{section.blurb}</p>}
        </div>
        <div className={styles.sectionControls}>
          {!forced && (scrollable || expanded) && (
            <button
              type="button"
              className={styles.seeAll}
              aria-expanded={expanded}
              onClick={onToggle}
            >
              {expanded ? 'Show less' : `See all ${section.guides.length}`}
            </button>
          )}
          {scrollable && (
            <>
              <button
                type="button"
                className={styles.arrow}
                aria-label={`Previous guides in ${section.title}`}
                disabled={!edges.prev}
                onClick={() => page(-1)}
              >
                ←
              </button>
              <button
                type="button"
                className={styles.arrow}
                aria-label={`Next guides in ${section.title}`}
                disabled={!edges.next}
                onClick={() => page(1)}
              >
                →
              </button>
            </>
          )}
        </div>
      </div>
      <ul
        ref={trackRef}
        className={expanded ? styles.cardGrid : styles.cardTrack}
        onScroll={measure}
        tabIndex={expanded ? undefined : 0}
        aria-label={`${section.title} guides`}
      >
        {section.guides.map((guide) => (
          <li key={guide.id}>
            <GuideCard guide={guide} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function GuidesVariantB({ quickstartData }) {
  const { siteConfig } = useDocusaurusContext();
  const metaTitle = `${TITLE}${siteConfig?.title ? ` | ${siteConfig.title}` : ''}`;

  const [search, setSearch] = useState('');
  const [levels, setLevels] = useState([]);
  const [topics, setTopics] = useState([]);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [openTopics, setOpenTopics] = useState([]);

  // Normalize guide data once: attach group, topics, and sort order from config.
  const guides = useMemo(
    () =>
      quickstartData
        // Skip files without an id, like the page's own _config.md.
        .filter(({ data }) => data?.id)
        .map(({ data }) => {
          const meta = GUIDE_META[data.id] || {};
          return {
            id: data.id,
            title: data.title,
            description: data.description || data.hoverSnippet || '',
            level: data.level || '',
            group: meta.group || 'other',
            topics: meta.topics || [],
            order: meta.order ?? Number.MAX_SAFE_INTEGER,
          };
        })
        .sort((a, b) => a.order - b.order),
    [quickstartData]
  );

  const byId = useMemo(
    () => Object.fromEntries(guides.map((guide) => [guide.id, guide])),
    [guides]
  );

  // Read filters from the URL on load so filtered views can be shared.
  useEffect(() => {
    setLevels(readParam(URL_PARAMS.level).filter((v) => LEVELS.includes(v)));
    setTopics(readParam(URL_PARAMS.topic).filter((v) => TOPICS.includes(v)));
  }, []);

  // Keep the URL in sync with the selected filters.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    params.delete(URL_PARAMS.level);
    params.delete(URL_PARAMS.topic);
    if (levels.length) params.set(URL_PARAMS.level, levels.join(','));
    if (topics.length) params.set(URL_PARAMS.topic, topics.join(','));
    const query = params.toString();
    const next = `${window.location.pathname}${query ? `?${query}` : ''}`;
    if (next !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState({}, '', next);
    }
  }, [levels, topics]);

  const counts = useMemo(() => {
    const level = {};
    const topic = {};
    guides.forEach((guide) => {
      level[guide.level] = (level[guide.level] || 0) + 1;
      guide.topics.forEach((t) => {
        topic[t] = (topic[t] || 0) + 1;
      });
    });
    return { level, topic };
  }, [guides]);

  const shown = useMemo(() => {
    const term = search.trim().toLowerCase();
    return guides.filter(
      (guide) =>
        (!term ||
          `${guide.title} ${guide.description}`.toLowerCase().includes(term)) &&
        (levels.length === 0 || levels.includes(guide.level)) &&
        (topics.length === 0 || guide.topics.some((t) => topics.includes(t)))
    );
  }, [guides, search, levels, topics]);

  const sections = GROUPS.map((group) => ({
    ...group,
    guides: shown.filter((guide) => guide.group === group.key),
  })).filter((section) => section.guides.length > 0);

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
  };

  const hasFilters = Boolean(search.trim()) || levels.length > 0 || topics.length > 0;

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

      <header className={styles.hero}>
        <div className={styles.container}>
          <h1 className={styles.heroTitle}>{TITLE}</h1>
          <p className={styles.heroIntro}>{INTRO}</p>
        </div>
      </header>

      <div className={`${styles.container} ${styles.bands}`}>
        <section className={styles.startBand} aria-labelledby="guides-start">
          <div className={styles.bandHeader}>
            <h2 id="guides-start">New to dbt? Pick a quickstart</h2>
            <p>Each one takes you from zero to a working dbt project.</p>
          </div>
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
          <p className={styles.startExtras}>
            <a href="#guides-topic-start">
              See all {guides.filter((guide) => guide.group === 'start').length} quickstarts
            </a>
          </p>
        </section>

        <section aria-labelledby="guides-next">
          <div className={styles.bandHeader}>
            <h2 id="guides-next">Finished a quickstart? Jump to a topic</h2>
          </div>
          <nav className={styles.jump} aria-label="Jump to a topic">
            {sections.map((section) => (
              <a
                key={section.key}
                href={`#guides-topic-${section.key}`}
                className={styles.jumpChip}
              >
                {section.title}
                <span className={styles.jumpCount}>{section.guides.length}</span>
              </a>
            ))}
          </nav>
        </section>

        <section aria-labelledby="guides-all" className={styles.browseBand}>
          <div className={styles.bandHeader}>
            <h2 id="guides-all">Browse by topic</h2>
            <p>Swipe a row, or filter and search across all guides.</p>
          </div>

          <div className={styles.browse}>
            <aside className={styles.filters} aria-label="Filters">
              <div className={styles.filtersHeader}>
                <button
                  type="button"
                  className={styles.filtersToggle}
                  aria-expanded={filtersOpen}
                  onClick={() => setFiltersOpen((open) => !open)}
                >
                  Filter by
                  <span aria-hidden="true">{filtersOpen ? ' −' : ' +'}</span>
                </button>
                <button
                  type="button"
                  className={styles.clearButton}
                  onClick={clearAll}
                  disabled={!hasFilters}
                >
                  Clear all
                </button>
              </div>
              <div
                className={`${styles.filtersBody} ${filtersOpen ? styles.filtersBodyOpen : ''}`}
              >
                <FilterGroup
                  legend="Level"
                  options={LEVELS}
                  selected={levels}
                  counts={counts.level}
                  onToggle={toggle(setLevels)}
                />
                <FilterGroup
                  legend="Topic"
                  options={TOPICS}
                  selected={topics}
                  counts={counts.topic}
                  onToggle={toggle(setTopics)}
                />
              </div>
            </aside>

            <div className={styles.results}>
              <div className={styles.resultsBar}>
                <label className={styles.search}>
                  <span>Search guides</span>
                  <input
                    type="search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search by title or description"
                  />
                </label>
                <p className={styles.resultCount} aria-live="polite">
                  Showing {shown.length} of {guides.length} guides
                </p>
              </div>

              {shown.length === 0 && (
                <p>No guides match. Clear a filter or try a different search.</p>
              )}

              {/* With a search or filter on, rows open into grids so every match shows. */}
              {sections.map((section) => (
                <TopicRow
                  key={section.key}
                  section={section}
                  forced={hasFilters}
                  expanded={hasFilters || openTopics.includes(section.key)}
                  onToggle={() => toggle(setOpenTopics)(section.key)}
                />
              ))}
            </div>
          </div>
        </section>
      </div>
    </Layout>
  );
}

export default GuidesVariantB;
