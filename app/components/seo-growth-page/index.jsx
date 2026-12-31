"use client";

import Link from "next/link";
import { FaArrowLeft, FaArrowRight, FaSearch } from "react-icons/fa";
import seoData from "../../../utils/seo-case-study-data.json";
import { useI18n } from "../i18n-provider";
import FullPageShell from "../full-page-shell";
import styles from "./seo-growth-page.module.scss";

const monthShort = {
  vi: ["Thg 8", "Thg 9", "Thg 10", "Thg 11", "Thg 12"],
  en: ["Aug", "Sep", "Oct", "Nov", "Dec"],
};

function formatNumber(value, locale, maximumFractionDigits = 0) {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "vi-VN", { maximumFractionDigits }).format(value);
}

function formatPercent(value, locale, maximumFractionDigits = 2) {
  return new Intl.NumberFormat(locale === "en" ? "en-US" : "vi-VN", {
    style: "percent",
    maximumFractionDigits,
    minimumFractionDigits: maximumFractionDigits,
  }).format(value);
}

function formatChange(value, locale) {
  const sign = value > 0 ? "+" : value < 0 ? "−" : "";
  return `${sign}${formatNumber(Math.abs(value), locale, 2)}%`;
}

function trendChartPath(rows) {
  const values = rows.map((row) => row.sessions);
  const max = Math.max(...values) * 1.12;
  const points = values.map((value, index) => ({
    x: 64 + (index * 672) / Math.max(1, values.length - 1),
    y: 222 - (value / max) * 168,
    value,
  }));
  return { points, path: points.map((point, index) => `${index ? "L" : "M"}${point.x} ${point.y}`).join(" ") };
}

function MetricCard({ label, value, change, detail, tone = "neutral" }) {
  return (
    <article className={`${styles.metricCard} ${styles[tone]}`}>
      <p className={styles.metricLabel}>{label}</p>
      <p className={styles.metricValue}>{value}</p>
      {change ? <p className={styles.metricChange}>{change}</p> : null}
      {detail ? <p className={styles.metricDetail}>{detail}</p> : null}
    </article>
  );
}

function PageHeading({ eyebrow, title, description }) {
  return (
    <header className={styles.pageHeading}>
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h2>{title}</h2>
      {description ? <p className={styles.lede}>{description}</p> : null}
    </header>
  );
}

function SeoGrowthPageContent() {
  const { dictionary, locale } = useI18n();
  const copy = dictionary.seoGrowth;
  const numberLocale = locale === "en" ? "en-US" : "vi-VN";
  const organic = seoData.organic.sessions;
  const august = seoData.monthly[0];
  const december = seoData.monthly.at(-1);
  const monthlyChange = ((december.sessions - august.sessions) / august.sessions) * 100;
  const trend = trendChartPath(seoData.monthly);
  const mobile = seoData.devices.find((item) => item.id === "mobile");
  const mobileChange = ((mobile.projectActiveUsers - mobile.baselineActiveUsers) / mobile.baselineActiveUsers) * 100;
  const queryReport = seoData.searchConsole.queries;
  const forecast = seoData.landingPageGroups.find((item) => item.id === "forecast-content");
  const landingMax = Math.max(forecast.baselineSessions, forecast.projectSessions);

  const sections = [
    {
      id: "overview", label: copy.sections.overview, tone: "dark",
      content: (
        <main className={styles.slide}>
          <div className={styles.slideInner}>
            <div className={styles.heroTopline}>
              <p className={styles.eyebrow}>{copy.eyebrow}</p>
              <Link href="/" className={styles.backLink}><FaArrowLeft aria-hidden="true" />{copy.back}</Link>
            </div>
            <div className={styles.heroCopy}>
              <p className={styles.period}>{copy.period}</p>
              <h1>{copy.title}</h1>
              <p className={styles.lede}>{copy.description}</p>
            </div>
            <div className={styles.metricGrid} aria-label={copy.sections.overview}>
              <MetricCard label={copy.labels.sessions} value={formatNumber(organic.after, numberLocale)} change={formatChange(organic.percentChange, numberLocale)} detail={`${formatNumber(organic.before, numberLocale)} → ${formatNumber(organic.after, numberLocale)} · ${copy.labels.periodComparison}`} tone="pink" />
              <MetricCard label={copy.labels.monthSessions} value={formatNumber(december.sessions, numberLocale)} change={formatChange(monthlyChange, numberLocale)} detail={`${formatNumber(august.sessions, numberLocale)} → ${formatNumber(december.sessions, numberLocale)} · ${copy.labels.monthComparison}`} tone="blue" />
              <MetricCard label={copy.labels.clicks} value={formatNumber(queryReport.clicks, numberLocale)} detail={copy.labels.searchConsolePeriod} tone="amber" />
              <MetricCard label={copy.labels.impressions} value={formatNumber(queryReport.impressions, numberLocale)} detail={`${copy.labels.ctr}: ${formatPercent(queryReport.ctr, numberLocale)}`} tone="mint" />
            </div>
            <div className={styles.periodStrip}>
              <span><strong>{copy.labels.baselineWindow}</strong>{copy.baselinePeriod}</span>
              <span><strong>{copy.labels.projectWindow}</strong>{copy.period}</span>
            </div>
          </div>
        </main>
      ),
    },
    {
      id: "trend", label: copy.sections.trend, tone: "light",
      content: (
        <main className={styles.slide}>
          <div className={styles.slideInner}>
            <PageHeading eyebrow="01 / ORGANIC SEARCH" title={copy.sections.trend} description={copy.trendNote} />
            <section className={styles.chartPanel} aria-labelledby="seo-trend-heading">
              <div className={styles.panelTopline}><h3 id="seo-trend-heading">{copy.labels.sessions}</h3><span>{copy.period}</span></div>
              <div className={styles.chartWrap}>
                <svg className={styles.trendChart} viewBox="0 0 800 280" role="img" aria-labelledby="seo-trend-chart-title seo-trend-chart-desc">
                  <title id="seo-trend-chart-title">{copy.labels.sessions} · {copy.period}</title>
                  <desc id="seo-trend-chart-desc">{copy.trendNote}</desc>
                  {[0, 1, 2, 3].map((line) => <line key={line} x1="45" x2="755" y1={46 + line * 56} y2={46 + line * 56} className={styles.gridLine} />)}
                  <path d={trend.path} className={styles.trendPath} />
                  {trend.points.map((point, index) => (
                    <g key={seoData.monthly[index].month}>
                      <circle cx={point.x} cy={point.y} r="6" className={styles.trendPoint}><title>{`${monthShort[locale][index]}: ${formatNumber(point.value, numberLocale)}`}</title></circle>
                      <text x={point.x} y="254" textAnchor="middle" className={styles.axisLabel}>{monthShort[locale][index]}</text>
                    </g>
                  ))}
                </svg>
              </div>
              <div className={styles.tableScroll}>
                <table className={styles.dataTable}>
                  <caption>{`${copy.sections.trend} — ${copy.labels.sessions}`}</caption>
                  <thead><tr><th scope="col">{copy.labels.month}</th><th scope="col">{copy.labels.sessions}</th></tr></thead>
                  <tbody>{seoData.monthly.map((row, index) => <tr key={row.month}><th scope="row">{monthShort[locale][index]}</th><td>{formatNumber(row.sessions, numberLocale)}</td></tr>)}</tbody>
                </table>
              </div>
            </section>
          </div>
        </main>
      ),
    },
    {
      id: "strategy", label: copy.sections.strategy, tone: "dark",
      content: (
        <main className={styles.slide}>
          <div className={styles.slideInner}>
            <PageHeading eyebrow="02 / DELIVERY" title={copy.strategiesHeading} description={copy.strategiesDisclosure} />
            <div className={styles.strategyGrid}>
              {copy.strategies.map((item, index) => <article className={styles.strategyCard} key={item.title}><span className={styles.strategyNumber}>{String(index + 1).padStart(2, "0")}</span><div><h3>{item.title}</h3><p>{item.description}</p></div><FaSearch aria-hidden="true" className={styles.strategyIcon} /></article>)}
            </div>
          </div>
        </main>
      ),
    },
    {
      id: "health", label: copy.sections.health, tone: "light",
      content: (
        <main className={styles.slide}>
          <div className={styles.slideInner}>
            <PageHeading eyebrow="03 / MOBILE AUDIENCE" title={copy.mobileHeading} description={copy.mobileNote} />
            <section className={styles.devicePanel} aria-label={copy.labels.activeUsers}>
              <div className={styles.metricGrid}>
                <MetricCard label={copy.labels.activeUsers} value={formatNumber(mobile.projectActiveUsers, numberLocale)} change={formatChange(mobileChange, numberLocale)} detail={copy.labels.projectWindow} tone="pink" />
                <MetricCard label={copy.labels.baselineMobileUsers} value={formatNumber(mobile.baselineActiveUsers, numberLocale)} detail={copy.baselinePeriod} tone="blue" />
              </div>
              <div className={styles.mobileComparison}>
                <div className={styles.mobileBarRow}><strong>{copy.labels.baselineWindow}</strong><div className={styles.barTrack}><span className={styles.barBaseline} style={{ width: `${(mobile.baselineActiveUsers / mobile.projectActiveUsers) * 100}%` }} /></div><b>{formatNumber(mobile.baselineActiveUsers, numberLocale)}</b></div>
                <div className={styles.mobileBarRow}><strong>{copy.labels.projectWindow}</strong><div className={styles.barTrack}><span className={styles.barProject} style={{ width: "100%" }} /></div><b>{formatNumber(mobile.projectActiveUsers, numberLocale)}</b></div>
              </div>
            </section>
          </div>
        </main>
      ),
    },
    {
      id: "keywords", label: copy.sections.keywords, tone: "dark",
      content: (
        <main className={styles.slide}>
          <div className={styles.slideInner}>
            <PageHeading eyebrow="04 / SEARCH VISIBILITY" title={copy.keywordHeading} description={copy.keywordNote} />
            <div className={styles.querySummary}>
              <MetricCard label={copy.labels.clicks} value={formatNumber(queryReport.clicks, numberLocale)} detail={copy.labels.searchConsolePeriod} tone="pink" />
              <MetricCard label={copy.labels.impressions} value={formatNumber(queryReport.impressions, numberLocale)} detail={copy.period} tone="blue" />
              <MetricCard label={copy.labels.ctr} value={formatPercent(queryReport.ctr, numberLocale)} detail={copy.labels.clickThroughRate} tone="mint" />
              <MetricCard label={copy.labels.averagePosition} value={formatNumber(queryReport.averagePosition, numberLocale, 2)} detail={copy.labels.impressionWeighted} tone="amber" />
            </div>
            <section className={styles.queryPanel} aria-label={copy.labels.topicGroups}>
              <div className={styles.panelTopline}><h3>{copy.labels.topicGroups}</h3><span>{copy.labels.searchConsolePeriod}</span></div>
              <div className={styles.topicGrid}>{seoData.searchConsole.queryGroups.filter((group) => group.id !== "other").map((group) => <article className={styles.topicCard} key={group.id}><span>{copy.queryGroups[group.id] ?? group.id}</span><strong>{formatNumber(group.impressions, numberLocale)}</strong><small>{copy.labels.impressions}</small></article>)}</div>
            </section>
          </div>
        </main>
      ),
    },
    {
      id: "content", label: copy.sections.content, tone: "light",
      content: (
        <main className={styles.slide}>
          <div className={styles.slideInner}>
            <PageHeading eyebrow="05 / CONTENT" title={copy.contentHeading} description={copy.contentInsight} />
            <section className={styles.landingPanel} aria-label={copy.labels.landingGroup}>
              <div className={styles.metricGrid}>
                <MetricCard label={copy.labels.projectSessions} value={formatNumber(forecast.projectSessions, numberLocale)} change={formatChange(forecast.change.percentChange, numberLocale)} detail={copy.labels.projectWindow} tone="pink" />
                <MetricCard label={copy.labels.baselineSessions} value={formatNumber(forecast.baselineSessions, numberLocale)} detail={copy.baselinePeriod} tone="blue" />
                <MetricCard label={copy.labels.sessionShare} value={formatPercent(forecast.projectShare, numberLocale)} detail={`${formatPercent(forecast.baselineShare, numberLocale)} ${copy.labels.previousShare}`} tone="mint" />
              </div>
              <div className={styles.mobileComparison}>
                <div className={styles.mobileBarRow}><strong>{copy.labels.baselineWindow}</strong><div className={styles.barTrack}><span className={styles.barBaseline} style={{ width: `${(forecast.baselineSessions / landingMax) * 100}%` }} /></div><b>{formatNumber(forecast.baselineSessions, numberLocale)}</b></div>
                <div className={styles.mobileBarRow}><strong>{copy.labels.projectWindow}</strong><div className={styles.barTrack}><span className={styles.barProject} style={{ width: "100%" }} /></div><b>{formatNumber(forecast.projectSessions, numberLocale)}</b></div>
              </div>
              <p className={styles.smallNote}>{copy.landingNote}</p>
            </section>
          </div>
        </main>
      ),
    },
    {
      id: "sources", label: copy.sections.sources, tone: "dark",
      content: (
        <main className={styles.slide}>
          <div className={styles.slideInner}>
            <PageHeading eyebrow="06 / SOURCES" title={copy.sections.sources} description={copy.sourceFooter} />
            <section className={styles.sourceGrid} aria-label={copy.labels.source}>
              {copy.sourceCards.map((source, index) => <article className={styles.sourceCard} key={source.title}><span>{String(index + 1).padStart(2, "0")}</span><div><h3>{source.title}</h3><p>{source.description}</p></div></article>)}
            </section>
            <div className={styles.periodStrip}>
              <span><strong>{copy.labels.baselineWindow}</strong>{copy.baselinePeriod}</span>
              <span><strong>{copy.labels.projectWindow}</strong>{copy.period}</span>
            </div>
            <div className={styles.referenceLinks}>{copy.sourceLinks.map((source) => <a href={source.href} target="_blank" rel="noreferrer" key={source.href}>{source.label}<FaArrowRight aria-hidden="true" /></a>)}</div>
          </div>
        </main>
      ),
    },
  ];

  return <FullPageShell className="fp-seo-growth" sections={sections} />;
}

export default SeoGrowthPageContent;
