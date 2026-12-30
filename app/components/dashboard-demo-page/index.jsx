"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaArrowLeft, FaArrowUpRightFromSquare, FaChevronLeft, FaChevronRight, FaDownload, FaRotate } from "react-icons/fa6";
import { useI18n } from "../i18n-provider";
import styles from "./dashboard-demo.module.scss";

const MONTHS = ["mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const CONTACTS = ["cellular", "telephone"];
const VIEWS = ["overview", "analysis", "data", "automation"];
const HASH_ALIASES = {
  home: "overview", about: "overview", overview: "overview",
  trend: "analysis", month: "analysis", acquisition: "analysis", budget: "analysis", comparison: "analysis", funnel: "analysis",
  products: "data", table: "data",
  actions: "automation", methodology: "automation", source: "automation", automation: "automation",
};

function formatCount(value, locale) {
  return new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US", { maximumFractionDigits: 0 }).format(value ?? 0);
}

function formatRate(value, locale) {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US", { style: "percent", maximumFractionDigits: 1 }).format(value);
}

function formatAverage(value, locale) {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat(locale === "vi" ? "vi-VN" : "en-US", { maximumFractionDigits: 2 }).format(value);
}

function scopeKey(month, contact) {
  return `${month}|${contact}`;
}

function layoutFor(size) {
  if (size.width >= 1000 && size.height >= 560) return "wide";
  if (size.width >= 640 && size.height >= 420) return "medium";
  return "compact";
}

function pageCountFor(view, layout, shortViewport, compactTall) {
  if (shortViewport) {
    if (view === "overview") return 5;
    if (view === "analysis") return 4;
    if (view === "automation") return 8;
    return 2;
  }
  if (view === "overview" && (layout === "medium" || compactTall)) return 2;
  const counts = {
    wide: { overview: 1, analysis: 1, data: 1, automation: 2 },
    medium: { overview: 3, analysis: 3, data: 2, automation: 3 },
    compact: { overview: 4, analysis: 3, data: 2, automation: 4 },
  };
  return counts[layout][view];
}

function changeUrl({ month, contact, view }, method = "replaceState") {
  if (typeof window === "undefined") return;
  const url = new URL(window.location.href);
  url.searchParams.delete("period");
  url.searchParams.delete("device");
  if (month && month !== "all") url.searchParams.set("month", month);
  else url.searchParams.delete("month");
  if (contact && contact !== "all") url.searchParams.set("contact", contact);
  else url.searchParams.delete("contact");
  const next = `${url.pathname}${url.search}${view ? `#${view}` : url.hash}`;
  window.history[method]({}, "", next);
}

function useMeasuredRegion(ref) {
  const [size, setSize] = useState({ width: 0, height: 0, viewportHeight: 0 });

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    let frame = 0;
    const measure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const rect = element.getBoundingClientRect();
        const next = { width: Math.round(rect.width), height: Math.round(rect.height), viewportHeight: Math.round(window.visualViewport?.height ?? window.innerHeight) };
        setSize((current) => current.width === next.width && current.height === next.height && current.viewportHeight === next.viewportHeight ? current : next);
      });
    };
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    window.addEventListener("resize", measure, { passive: true });
    window.addEventListener("orientationchange", measure, { passive: true });
    window.visualViewport?.addEventListener("resize", measure, { passive: true });
    document.fonts?.ready.then(measure).catch(() => {});
    measure();
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", measure);
      window.removeEventListener("orientationchange", measure);
      window.visualViewport?.removeEventListener("resize", measure);
    };
  }, [ref]);

  return size;
}

function MetricCard({ label, value, note, tone }) {
  return (
    <article className={`${styles.metricCard} ${tone ? styles[tone] : ""}`}>
      <span className={styles.metricLabel}>{label}</span>
      <strong className={styles.metricValue}>{value}</strong>
      <span className={styles.metricNote}>{note}</span>
    </article>
  );
}

function ReportHeading({ eyebrow, title, description }) {
  return (
    <header className={styles.reportHeading}>
      <div>
        <p className={styles.eyebrow}>{eyebrow}</p>
        <h2>{title}</h2>
      </div>
      {description ? <p className={styles.reportDescription}>{description}</p> : null}
    </header>
  );
}

function ScopeChart({ title, rows, field, copy, locale, valueLabel, note, showRecords = true }) {
  const validRows = rows.filter((row) => row.records > 0);
  const maxRate = Math.max(...validRows.map((row) => row.conversion_rate ?? 0), 0.01);
  return (
    <section className={styles.chartCard} aria-label={title}>
      <div className={styles.cardHeading}>
        <h3>{title}</h3>
        {note ? <p>{note}</p> : null}
      </div>
      {validRows.length ? (
        <div className={styles.barList} role="list">
          {validRows.map((row) => {
            const label = row[field] === "unknown" ? copy.data.unknown : field === "month" ? copy.months[row[field]] ?? row[field] : row[field];
            const width = Math.max(2, ((row.conversion_rate ?? 0) / maxRate) * 100);
            return (
              <div className={styles.barRow} role="listitem" key={row[field]}>
                <div className={styles.barLabels}><strong>{label}</strong><span>{showRecords ? formatCount(row.records, locale) : ""}</span></div>
                <div className={styles.barTrack} aria-hidden="true"><span style={{ width: `${width}%` }} /></div>
                <div className={styles.barValues}><b>{formatRate(row.conversion_rate, locale)}</b><small>{valueLabel ?? copy.chart.rate}</small></div>
              </div>
            );
          })}
        </div>
      ) : <p className={styles.emptyState}>{copy.chart.noData}</p>}
    </section>
  );
}

function OutcomeCard({ totals, copy, locale, compact = false }) {
  const total = totals.records || 0;
  const subscribedWidth = total ? (totals.subscribed / total) * 100 : 0;
  return (
    <section className={`${styles.chartCard} ${compact ? styles.compactOutcome : ""}`} aria-label={copy.chart.outcome}>
      <div className={styles.cardHeading}><h3>{copy.chart.outcome}</h3><p>{formatCount(total, locale)} {copy.chart.records}</p></div>
      <div className={styles.outcomeBar} role="img" aria-label={`${copy.chart.success}: ${formatCount(totals.subscribed, locale)}; ${copy.chart.other}: ${formatCount(totals.not_subscribed, locale)}`}>
        <span style={{ width: `${subscribedWidth}%` }} />
      </div>
      <div className={styles.outcomeLegend}>
        <div><i className={styles.legendBlue} /><span>{copy.chart.success}</span><strong>{formatCount(totals.subscribed, locale)}</strong></div>
        <div><i className={styles.legendGray} /><span>{copy.chart.other}</span><strong>{formatCount(totals.not_subscribed, locale)}</strong></div>
      </div>
      <p className={styles.outcomeRate}>{formatRate(totals.conversion_rate, locale)} <span>{copy.chart.rate}</span></p>
    </section>
  );
}

function AggregateTable({ title, rows, field, copy, locale, rowLimit }) {
  const [page, setPage] = useState(0);
  const pageCount = Math.max(1, Math.ceil(rows.length / rowLimit));
  const currentPage = Math.min(page, pageCount - 1);
  const visibleRows = rows.slice(currentPage * rowLimit, (currentPage + 1) * rowLimit);
  return (
    <section className={styles.tableCard}>
      <div className={styles.cardHeading}><h3>{title}</h3><span>{formatCount(rows.length, locale)} {copy.data.rows}</span></div>
      <table className={styles.table}>
        <thead><tr><th scope="col">{copy.data.category}</th><th scope="col">{copy.data.records}</th><th scope="col">{copy.data.subscribed}</th><th scope="col">{copy.data.rate}</th></tr></thead>
        <tbody>
          {visibleRows.map((row) => <tr key={row[field]}><th scope="row">{row[field] === "unknown" ? copy.data.unknown : field === "poutcome" && row[field] === "nonexistent" ? (locale === "vi" ? "Chưa liên hệ trước đó" : "No prior contact") : row[field]}</th><td>{formatCount(row.records, locale)}</td><td>{formatCount(row.subscribed, locale)}</td><td>{formatRate(row.conversion_rate, locale)}</td></tr>)}
        </tbody>
      </table>
      {pageCount > 1 ? (
        <div className={styles.tablePager}>
            <span>{copy.data.page} {currentPage + 1} / {pageCount}</span>
          <div>
            <button type="button" aria-label={copy.pager.previous} disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}><FaChevronLeft aria-hidden="true" /></button>
            <button type="button" aria-label={copy.pager.next} disabled={currentPage + 1 >= pageCount} onClick={() => setPage(currentPage + 1)}><FaChevronRight aria-hidden="true" /></button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function Pager({ page, pageCount, copy, setPage, view }) {
  if (pageCount <= 1) return null;
  return (
    <nav className={styles.screenPager} aria-label={copy.tabs[view]}>
      <button type="button" onClick={() => setPage((value) => Math.max(0, value - 1))} disabled={page === 0}><FaChevronLeft aria-hidden="true" />{copy.pager.previous}</button>
      <span>{copy.pager.page} {page + 1} {copy.pager.of} {pageCount}</span>
      <button type="button" onClick={() => setPage((value) => Math.min(pageCount - 1, value + 1))} disabled={page + 1 >= pageCount}>{copy.pager.next}<FaChevronRight aria-hidden="true" /></button>
    </nav>
  );
}

function Workflow({ copy, stepIndex = null }) {
  const steps = stepIndex === null ? copy.automation.steps : [copy.automation.steps[stepIndex]];
  return (
    <section className={styles.workflowCard}>
      <div className={styles.cardHeading}><h3>{copy.automation.stepsTitle}</h3><span>Python → Next.js</span></div>
      <ol className={styles.workflowList}>
        {steps.map(([title, body], index) => { const number = stepIndex === null ? index : stepIndex; return <li key={title}><span className={styles.workflowNumber}>{String(number + 1).padStart(2, "0")}</span><div><strong>{title}</strong><p>{body}</p></div></li>; })}
      </ol>
    </section>
  );
}

function HashValue({ label, value }) {
  return <div className={styles.hashValue}><span>{label}</span><code title={value}>{value || "—"}</code></div>;
}

function DashboardDemoPageContent({ manifest, initialData, initialMonth = "all", initialContact = "all", initialView = "overview", loadError = false }) {
  const { dictionary, locale, setLocale } = useI18n();
  const copy = dictionary.dashboard;
  const [month, setMonth] = useState(initialMonth);
  const [contact, setContact] = useState(initialContact);
  const [view, setView] = useState(initialView);
  const [page, setPage] = useState(0);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [data, setData] = useState(initialData);
  const [dataKey, setDataKey] = useState(initialData ? scopeKey(initialMonth, initialContact) : "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(loadError);
  const requestRef = useRef(0);
  const cacheRef = useRef(initialData ? { [scopeKey(initialMonth, initialContact)]: initialData } : {});
  const reportRegionRef = useRef(null);
  const reportSize = useMeasuredRegion(reportRegionRef);
  const layout = layoutFor(reportSize);
  const shortViewport = reportSize.viewportHeight > 0 && reportSize.viewportHeight <= 560;
  const compactTall = layout === "compact" && !shortViewport && reportSize.height >= 520;
  const pageCount = pageCountFor(view, layout, shortViewport, compactTall);
  const activePage = Math.min(page, pageCount - 1);
  const selectedKey = scopeKey(month, contact);
  const reportReady = manifest?.status === "ready";
  const activeData = dataKey === selectedKey ? data : null;
  const totals = activeData?.totals;
  const source = manifest?.source ?? {};
  const exports = manifest?.exports ?? {};
  const selectedViewCopy = copy.views[view];
  const rowLimit = shortViewport
    ? Math.max(1, Math.min(4, Math.floor((reportSize.height - 150) / 34)))
    : Math.max(4, Math.min(12, Math.floor((reportSize.height - 210) / 34)));

  const selectView = useCallback((nextView, historyMethod = "pushState") => {
    if (!VIEWS.includes(nextView)) return;
    setView(nextView);
    setPage(0);
    changeUrl({ month, contact, view: nextView }, historyMethod);
  }, [contact, month]);

  useEffect(() => {
    const syncHash = () => {
      const key = window.location.hash.slice(1).toLowerCase();
      const mapped = HASH_ALIASES[key];
      if (mapped && mapped !== view) {
        setView(mapped);
        setPage(0);
      }
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    window.addEventListener("popstate", syncHash);
    return () => {
      window.removeEventListener("hashchange", syncHash);
      window.removeEventListener("popstate", syncHash);
    };
  }, [view]);

  useEffect(() => {
    const key = scopeKey(month, contact);
    const cached = cacheRef.current[key];
    if (cached) {
      setData(cached);
      setDataKey(key);
      setError(false);
      setLoading(false);
      return undefined;
    }
    const publicPath = manifest?.scopes?.[key]?.data;
    if (!reportReady || typeof publicPath !== "string" || !publicPath.startsWith("/reports/marketing/releases/")) {
      setDataKey("");
      setError(true);
      setLoading(false);
      return undefined;
    }
    const requestId = ++requestRef.current;
    const controller = new AbortController();
    setLoading(true);
    setError(false);
    setDataKey("");
    fetch(publicPath, { signal: controller.signal, cache: "force-cache" })
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load the selected report scope.");
        return response.json();
      })
      .then((payload) => {
        if (requestId !== requestRef.current) return;
        cacheRef.current[key] = payload;
        setData(payload);
        setDataKey(key);
        setLoading(false);
      })
      .catch((fetchError) => {
        if (fetchError.name === "AbortError" || requestId !== requestRef.current) return;
        setError(true);
        setLoading(false);
      });
    return () => controller.abort();
  }, [contact, manifest, month, reportReady]);

  const updateFilter = (key, value) => {
    if (key === "month") setMonth(value);
    if (key === "contact") setContact(value);
    changeUrl({ month: key === "month" ? value : month, contact: key === "contact" ? value : contact, view });
    setPage(0);
  };

  const retry = () => {
    cacheRef.current = {};
    setError(false);
    setDataKey("");
    setLoading(true);
    const requestId = ++requestRef.current;
    const key = scopeKey(month, contact);
    const publicPath = manifest?.scopes?.[key]?.data;
    if (!publicPath) {
      setError(true);
      setLoading(false);
      return;
    }
    fetch(publicPath, { cache: "reload" })
      .then((response) => { if (!response.ok) throw new Error("Could not reload the report."); return response.json(); })
      .then((payload) => { if (requestId !== requestRef.current) return; cacheRef.current[key] = payload; setData(payload); setDataKey(key); setLoading(false); })
      .catch(() => { if (requestId === requestRef.current) { setError(true); setLoading(false); } });
  };

  const monthRows = activeData?.by_month ?? [];
  const contactRows = activeData?.by_contact ?? [];
  const campaignRows = activeData?.by_campaign_contacts ?? [];
  const previousRows = activeData?.by_previous_outcome ?? [];
  const jobRows = activeData?.by_job ?? [];
  const educationRows = activeData?.by_education ?? [];
  const globalMetrics = useMemo(() => totals ? [
    [copy.metrics.records, formatCount(totals.records, locale), copy.metricNotes.records, "blue"],
    [copy.metrics.subscribed, formatCount(totals.subscribed, locale), copy.metricNotes.subscribed, "teal"],
    [copy.metrics.rate, formatRate(totals.conversion_rate, locale), copy.metricNotes.rate, "blue"],
    [copy.metrics.average, formatAverage(totals.avg_campaign_contacts, locale), copy.metricNotes.average, "amber"],
  ] : [], [copy, locale, totals]);

  const monthChart = <ScopeChart title={copy.chart.month} rows={monthRows} field="month" copy={copy} locale={locale} showRecords />;
  const contactChart = <ScopeChart title={copy.chart.contact} rows={contactRows} field="contact" copy={copy} locale={locale} showRecords />;
  const contactAnalysis = <ScopeChart title={copy.analysis.contact} rows={contactRows} field="contact" copy={copy} locale={locale} showRecords />;
  const campaignAnalysis = <ScopeChart title={copy.analysis.campaign} rows={campaignRows} field="campaign_band" copy={copy} locale={locale} showRecords note={copy.analysis.frequencyNote} />;
  const previousAnalysis = <ScopeChart title={copy.analysis.previous} rows={previousRows} field="poutcome" copy={copy} locale={locale} showRecords note={copy.analysis.previousNote} />;

  let body = null;
  if (!activeData) {
    body = (
      <div className={styles.statusState} role={error ? "alert" : "status"}>
        <span className={styles.statusDot} />
        <strong>{error ? copy.status.error : copy.status.loading}</strong>
        {error ? <button type="button" onClick={retry}><FaRotate aria-hidden="true" />{copy.status.retry}</button> : null}
      </div>
    );
  } else if (view === "overview") {
    if (layout === "wide") {
      body = <div className={`${styles.viewBody} ${styles.overviewWide}`}><div className={styles.metricGrid}>{globalMetrics.map(([label, value, note, tone]) => <MetricCard key={label} label={label} value={value} note={note} tone={tone} />)}</div><div className={styles.chartGrid}>{monthChart}{contactChart}</div><OutcomeCard totals={totals} copy={copy} locale={locale} compact /></div>;
    } else if (shortViewport && activePage === 0) {
      body = <div className={`${styles.viewBody} ${styles.overviewMetrics}`}><div className={styles.metricGrid}>{globalMetrics.map(([label, value, note, tone]) => <MetricCard key={label} label={label} value={value} note={note} tone={tone} />)}</div><p className={styles.scopeStatement}>{copy.metricNotes.rate}: <strong>{formatCount(totals.subscribed, locale)} / {formatCount(totals.records, locale)}</strong></p></div>;
    } else if (shortViewport && activePage === 1) body = <div className={styles.viewBody}><ScopeChart title={copy.chart.month} rows={monthRows.slice(0, 5)} field="month" copy={copy} locale={locale} showRecords /></div>;
    else if (shortViewport && activePage === 2) body = <div className={styles.viewBody}><ScopeChart title={copy.chart.month} rows={monthRows.slice(5)} field="month" copy={copy} locale={locale} showRecords /></div>;
    else if (shortViewport && activePage === 3) body = <div className={styles.viewBody}>{contactChart}</div>;
    else if (shortViewport && activePage === 4) body = <div className={styles.viewBody}><OutcomeCard totals={totals} copy={copy} locale={locale} /></div>;
    else if ((layout === "medium" || compactTall) && activePage === 0) {
      body = <div className={`${styles.viewBody} ${styles.overviewMetrics}`}><div className={styles.metricGrid}>{globalMetrics.map(([label, value, note, tone]) => <MetricCard key={label} label={label} value={value} note={note} tone={tone} />)}</div>{monthChart}</div>;
    } else if ((layout === "medium" || compactTall) && activePage === 1) {
      body = <div className={`${styles.viewBody} ${styles.chartGrid}`}>{contactChart}<OutcomeCard totals={totals} copy={copy} locale={locale} /></div>;
    } else if (activePage === 0) {
      body = <div className={`${styles.viewBody} ${styles.overviewMetrics}`}><div className={styles.metricGrid}>{globalMetrics.map(([label, value, note, tone]) => <MetricCard key={label} label={label} value={value} note={note} tone={tone} />)}</div><p className={styles.scopeStatement}>{copy.metricNotes.rate}: <strong>{formatCount(totals.subscribed, locale)} / {formatCount(totals.records, locale)}</strong></p></div>;
    } else if (activePage === 1) body = <div className={styles.viewBody}>{monthChart}</div>;
    else if (activePage === 2 && layout === "medium") body = <div className={`${styles.viewBody} ${styles.chartGrid}`}>{contactChart}<OutcomeCard totals={totals} copy={copy} locale={locale} /></div>;
    else if (activePage === 2) body = <div className={styles.viewBody}>{contactChart}</div>;
    else body = <div className={styles.viewBody}><OutcomeCard totals={totals} copy={copy} locale={locale} /></div>;
  } else if (view === "analysis") {
    body = shortViewport
      ? <div className={styles.viewBody}>{activePage === 0 ? contactAnalysis : activePage === 1 ? <ScopeChart title={copy.analysis.campaign} rows={campaignRows.slice(0, 3)} field="campaign_band" copy={copy} locale={locale} showRecords note={copy.analysis.frequencyNote} /> : activePage === 2 ? <ScopeChart title={copy.analysis.campaign} rows={campaignRows.slice(3)} field="campaign_band" copy={copy} locale={locale} showRecords note={copy.analysis.frequencyNote} /> : previousAnalysis}</div>
      : layout === "wide"
      ? <div className={`${styles.viewBody} ${styles.analysisGrid}`}>{contactAnalysis}{campaignAnalysis}{previousAnalysis}</div>
      : <div className={styles.viewBody}>{activePage === 0 ? contactAnalysis : activePage === 1 ? campaignAnalysis : previousAnalysis}</div>;
  } else if (view === "data") {
    body = layout === "wide"
      ? <div className={`${styles.viewBody} ${styles.tableGrid}`}><AggregateTable title={copy.data.jobs} rows={jobRows} field="job" copy={copy} locale={locale} rowLimit={rowLimit} /><AggregateTable title={copy.data.education} rows={educationRows} field="education" copy={copy} locale={locale} rowLimit={rowLimit} /></div>
      : <div className={styles.viewBody}><AggregateTable title={activePage === 0 ? copy.data.jobs : activePage === 1 && layout === "compact" ? copy.data.previous : copy.data.education} rows={activePage === 0 ? jobRows : activePage === 1 && layout === "compact" ? previousRows : educationRows} field={activePage === 0 ? "job" : activePage === 1 && layout === "compact" ? "poutcome" : "education"} copy={copy} locale={locale} rowLimit={rowLimit} /></div>;
  } else if (view === "automation") {
    const provenance = (
      <section className={styles.infoCard}>
        <div className={styles.cardHeading}><h3>{copy.automation.sourceTitle}</h3><a href={source.page} target="_blank" rel="noreferrer">{copy.automation.source}<FaArrowUpRightFromSquare aria-hidden="true" /></a></div>
        <dl className={styles.sourceDetails}>
          <div><dt>{copy.automation.sourceRows}</dt><dd>{formatCount(source.records, locale)}</dd></div>
          <div><dt>{copy.automation.builtAt}</dt><dd>{manifest?.built_at ?? "—"}</dd></div>
          <div><dt>{copy.automation.license}</dt><dd>{copy.automation.licenseValue}</dd></div>
        </dl>
        <HashValue label={copy.automation.archiveHash} value={source.archive_sha256} />
        <HashValue label={copy.automation.csvHash} value={source.csv_sha256} />
        <p className={styles.attribution}>{copy.automation.attribution}</p>
        <div className={styles.downloadLinks}><a href={exports.source} download><FaDownload aria-hidden="true" />{copy.sourceDownload}</a><a href={source.page} target="_blank" rel="noreferrer">UCI dataset<FaArrowUpRightFromSquare aria-hidden="true" /></a></div>
      </section>
    );
    const quality = (
      <section className={styles.infoCard}>
        <div className={styles.cardHeading}><h3>{copy.automation.qualityTitle}</h3><span className={styles.qualityBadge}>{copy.status.ready}</span></div>
        <div className={styles.qualityGrid}><div><span>{copy.automation.duplicates}</span><strong>{formatCount(manifest?.quality?.exact_full_row_duplicates_retained, locale)}</strong></div><div><span>{copy.automation.empty}</span><strong>{formatCount(manifest?.quality?.empty_cells, locale)}</strong></div><div className={styles.unknownQuality}><span>{copy.automation.unknown}</span><strong>{formatCount(Object.values(manifest?.quality?.unknown_by_field ?? {}).reduce((sum, value) => sum + value, 0), locale)}</strong></div></div>
      </section>
    );
    const definitions = <section className={styles.infoCard}><div className={styles.cardHeading}><h3>{copy.automation.definitionsTitle}</h3></div><ul className={styles.definitionList}>{copy.automation.definitions.map((line) => <li key={line}>{line}</li>)}</ul></section>;
    if (shortViewport) body = activePage < 5 ? <div className={styles.viewBody}><Workflow copy={copy} stepIndex={activePage} /></div> : activePage === 5 ? <div className={styles.viewBody}>{provenance}</div> : activePage === 6 ? <div className={styles.viewBody}>{quality}</div> : <div className={styles.viewBody}>{definitions}</div>;
    else if (layout === "wide") body = activePage === 0 ? <div className={styles.viewBody}><Workflow copy={copy} /></div> : <div className={`${styles.viewBody} ${styles.automationWide}`}>{provenance}<div className={styles.automationSide}>{quality}{definitions}</div></div>;
    else if (activePage === 0) body = <div className={styles.viewBody}><Workflow copy={copy} /></div>;
    else if (activePage === 1) body = <div className={styles.viewBody}>{provenance}</div>;
    else if (layout === "compact" && activePage === 2) body = <div className={styles.viewBody}>{quality}</div>;
    else body = <div className={styles.viewBody}>{layout === "compact" ? definitions : <div className={styles.automationMedium}>{quality}{definitions}</div>}</div>;
  }

  return (
    <main className={styles.dashboard} data-layout={layout} data-short={shortViewport ? "true" : "false"}>
      <header className={styles.topbar}>
        <div className={styles.brandBlock}>
          <span className={styles.brandMark} aria-hidden="true">MA</span>
          <div className={styles.brandText}><h1><span className={styles.fullTitle}>{copy.title}</span><span className={styles.compactTitle}>{copy.compactTitle}</span></h1><p>{copy.subtitle}</p></div>
          <span className={styles.datasetBadge}><i />{copy.datasetBadge}</span>
        </div>
        <div className={styles.topActions}>
          <button type="button" className={styles.localeButton} aria-label={copy.localeLabel} onClick={() => setLocale(locale === "vi" ? "en" : "vi")}>{locale === "vi" ? "VI" : "EN"}</button>
          <a className={styles.downloadButton} href={exports.workbook} download aria-label={copy.download}><FaDownload aria-hidden="true" /><span>{copy.download}</span></a>
          <Link className={styles.backButton} href="/" aria-label={copy.back}><FaArrowLeft aria-hidden="true" /><span>{copy.back}</span></Link>
        </div>
      </header>

      <section className={`${styles.filterRow} ${shortViewport && !filtersOpen ? styles.filtersCollapsed : ""}`} aria-label={copy.filters.title}>
        <div className={styles.filterHeading}><span>{copy.filters.title}</span><button type="button" className={styles.filterToggle} aria-expanded={filtersOpen} onClick={() => setFiltersOpen((open) => !open)}>{filtersOpen ? copy.filters.hide : copy.filters.show}</button><button type="button" className={styles.filterReset} onClick={() => { setMonth("all"); setContact("all"); changeUrl({ month: "all", contact: "all", view }); setPage(0); }}>{copy.filters.reset}</button></div>
        <label><span>{copy.filters.month}</span><select value={month} onChange={(event) => updateFilter("month", event.target.value)}><option value="all">{copy.filters.allMonths}</option>{MONTHS.map((key) => <option value={key} key={key}>{copy.months[key]}</option>)}</select></label>
        <label><span>{copy.filters.contact}</span><select value={contact} onChange={(event) => updateFilter("contact", event.target.value)}><option value="all">{copy.filters.allContacts}</option>{CONTACTS.map((key) => <option value={key} key={key}>{copy.filters[key]}</option>)}</select></label>
        <p className={styles.scopeMeta}>{loading ? copy.status.loading : error ? copy.status.error : `${formatCount(totals?.records, locale)} ${copy.chart.records}`}</p>
      </section>

      <nav className={styles.tabs} aria-label={copy.filters.title}>
        {VIEWS.map((item) => <button type="button" className={view === item ? styles.activeTab : ""} aria-current={view === item ? "page" : undefined} key={item} onClick={() => selectView(item)}>{copy.tabs[item]}</button>)}
      </nav>

      <section className={styles.reportRegion} ref={reportRegionRef} aria-live="polite">
        <div className={styles.reportPanel} onKeyDown={(event) => {
          if (event.target.closest("button, a, select, input, textarea")) return;
          if (event.key === "ArrowRight" && activePage + 1 < pageCount) setPage(activePage + 1);
          if (event.key === "ArrowLeft" && activePage > 0) setPage(activePage - 1);
        }}>
          <ReportHeading eyebrow={`${copy.datasetBadge} · ${copy.tabs[view]}`} title={selectedViewCopy.title} description={selectedViewCopy.description} />
          {body}
          <Pager page={activePage} pageCount={pageCount} copy={copy} setPage={setPage} view={view} />
        </div>
      </section>

      <footer className={styles.footer}>
        <span><i />{copy.footer}</span>
        <span>{manifest?.built_at ? `${locale === "vi" ? "Cập nhật" : "Built"} ${manifest.built_at}` : ""}</span>
      </footer>
    </main>
  );
}

export default DashboardDemoPageContent;
