"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { FaArrowLeft, FaChartLine } from "react-icons/fa";
import { useI18n } from "../i18n-provider";
import FullPageShell from "../full-page-shell";

function formatMetricValue(metricKey, value, locale) {
  if (metricKey === "cpl") {
    return locale === "en" ? `${new Intl.NumberFormat("en-US").format(value)} VND` : `${new Intl.NumberFormat("vi-VN").format(value)}đ`;
  }

  if (metricKey === "ctr") {
    const formattedValue = value.toFixed(1);

    return locale === "en" ? `${formattedValue}%` : `${formattedValue.replace(".", ",")}%`;
  }

  return `${value}`;
}

function formatComparisonValue(metricKey, value, locale) {
  if (metricKey === "spend" || metricKey === "cpl") {
    return locale === "en" ? `${new Intl.NumberFormat("en-US").format(value)} VND` : `${new Intl.NumberFormat("vi-VN").format(value)}đ`;
  }

  return value;
}

function buildPath(values, maxValue) {
  return values
    .map((value, index) => {
      const x = 40 + index * 74;
      const y = 208 - (value / maxValue) * 150;
      return `${index === 0 ? "M" : "L"}${x} ${y}`;
    })
    .join(" ");
}

function DashboardDemoPageContent() {
  const { dictionary, locale } = useI18n();
  const dashboard = dictionary.dashboard;
  const metricOptions = dashboard.metricOptions;
  const comparisonOptions = dashboard.comparisonOptions;
  const dashboardSummary = dashboard.summary;
  const budgetMix = dashboard.budgetMix;
  const channelComparison = dashboard.channelComparison;
  const insights = dashboard.insights;
  const nextActions = dashboard.nextActions;
  const performanceSeries = dashboard.performanceSeries;
  const channelConfig = dashboard.channelConfig;
  const chartChannels = useMemo(() => Object.keys(channelConfig), [channelConfig]);
  const [activeMetric, setActiveMetric] = useState("leads");
  const [activeChannel, setActiveChannel] = useState("MetaAds");
  const [activeComparisonMetric, setActiveComparisonMetric] = useState("spend");
  const [activeComparisonChannel, setActiveComparisonChannel] = useState("Meta Ads");

  const metricData = performanceSeries[activeMetric];

  const chartData = useMemo(() => {
    const allValues = metricData.rows.flatMap((row) => chartChannels.map((channel) => row[channel]));
    const maxValue = Math.max(...allValues);

    return chartChannels.map((channel) => ({
      key: channel,
      label: channelConfig[channel].label,
      color: channelConfig[channel].color,
      values: metricData.rows.map((row) => row[channel]),
      path: buildPath(metricData.rows.map((row) => row[channel]), maxValue)
    }));
  }, [chartChannels, channelConfig, metricData.rows]);

  const activePoint = metricData.rows[metricData.rows.length - 1];
  const activeChannelLabel = channelConfig[activeChannel].label;
  const activeValue = activePoint[activeChannel];
  const comparisonMaxValue = Math.max(...channelComparison.map((item) => item[activeComparisonMetric]));
  const activeComparisonData = channelComparison.find((item) => item.name === activeComparisonChannel) ?? channelComparison[0];

  const donutSegments = useMemo(() => {
    const radius = 64;
    const circumference = 2 * Math.PI * radius;

    return budgetMix.map((item, index) => {
      const length = circumference * (item.share / 100);
      const dashOffset = budgetMix
        .slice(0, index)
        .reduce((sum, previousItem) => sum + circumference * (previousItem.share / 100), 0);

      return {
        ...item,
        radius,
        circumference,
        dashArray: `${length} ${circumference - length}`,
        dashOffset: -dashOffset
      };
    });
  }, [budgetMix]);

  return (
    <FullPageShell className="fp-dashboard" sections={[
      { id: "overview", label: dashboard.title, tone: "dark", content: <div className="dashboard-slide">
        <div className="dashboard-slide-inner">
        <div className="flex flex-col gap-4 rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-4 sm:rounded-[2rem] sm:p-5 shadow-[0_0_60px_rgba(0,0,0,0.24)] backdrop-blur xl:flex-row xl:items-center xl:justify-between xl:p-7">
          <div className="max-w-3xl">
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
              <span className="rounded-full border border-sky-300/20 bg-sky-300/10 px-3 py-1 text-xs font-medium text-sky-100">
                {dashboard.headerBadges[0]}
              </span>
              <span className="rounded-full border border-emerald-300/20 bg-emerald-300/10 px-3 py-1 text-xs font-medium text-emerald-100">
                {dashboard.headerBadges[1]}
              </span>
            </div>
            <h1 className="mt-4 text-2xl font-bold leading-tight text-white sm:text-3xl md:text-5xl">
              {dashboard.title}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 md:text-base">
              {dashboard.description}
            </p>
            <p className="mt-3 text-sm font-medium text-sky-200">
              {dashboard.subtitle}
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Link href="/" className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-white transition hover:border-sky-300/40 hover:text-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50">
              <FaArrowLeft size={12} aria-hidden="true" />
              <span>{dashboard.back}</span>
            </Link>
            <div className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-center text-sm font-medium text-emerald-100">
              {dashboard.snapshot}
            </div>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          {dashboardSummary.map((item) => (
            <article key={item.label} className="rounded-[1.35rem] border border-white/10 bg-[linear-gradient(180deg,rgba(18,26,48,0.95)_0%,rgba(8,12,26,0.98)_100%)] p-4 shadow-[0_0_30px_rgba(0,0,0,0.18)] sm:rounded-[1.75rem] sm:p-5">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{item.label}</p>
              <p className="mt-3 text-2xl font-bold text-white sm:mt-4 sm:text-3xl">{item.value}</p>
              <p className="mt-2 text-sm text-emerald-200">{item.note}</p>
            </article>
          ))}
        </div>

        </div>
      </div> },
      { id: "trend", label: dashboard.trendTitle, tone: "light", content: <div className="dashboard-slide"><div className="dashboard-slide-inner">
          <section className="rounded-[1.5rem] border border-white/10 bg-[linear-gradient(180deg,rgba(18,26,48,0.96)_0%,rgba(8,12,26,0.98)_100%)] p-4 shadow-[0_0_40px_rgba(0,0,0,0.20)] sm:rounded-[2rem] sm:p-5 lg:p-7">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.28em] text-violet-200">{dashboard.trendTitle}</p>
                <h2 className="mt-3 text-2xl font-semibold text-white">{dashboard.trendSubtitle}</h2>
                <p className="mt-2 text-sm leading-7 text-slate-300">{dashboard.trendDescription}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {metricOptions.map((metric) => {
                  const isActive = metric.key === activeMetric;

                  return (
                    <button
                      key={metric.key}
                      type="button"
                      onClick={() => setActiveMetric(metric.key)}
                      className={`rounded-full px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 ${isActive ? "border border-sky-300/30 bg-sky-300/15 text-sky-100" : "border border-white/10 bg-white/[0.04] text-slate-300 hover:text-white"}`}
                    >
                      {metric.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 rounded-[1.25rem] border border-white/10 bg-[#060b17]/80 p-3 sm:rounded-[1.75rem] sm:p-4 lg:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <p className="text-sm font-medium text-white">{metricOptions.find((item) => item.key === activeMetric)?.description}</p>
                  <p className="mt-1 text-xs text-slate-400">{dashboard.metricUnitNote}</p>
                </div>
                <div className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs text-slate-300">
                  {dashboard.interactionMode}
                </div>
              </div>

              <div className="mt-5 overflow-hidden sm:mt-6">
                <svg viewBox="0 0 540 260" className="h-[210px] w-full sm:h-[260px]" role="img" aria-label={dashboard.chartAriaLabel}>
                  <defs>
                    <linearGradient id="chart-grid" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="rgba(255,255,255,0.14)" />
                      <stop offset="100%" stopColor="rgba(255,255,255,0.02)" />
                    </linearGradient>
                  </defs>
                  {[0, 1, 2, 3].map((line) => (
                    <line key={line} x1="40" y1={58 + line * 50} x2="484" y2={58 + line * 50} stroke="url(#chart-grid)" strokeWidth="1" />
                  ))}
                  {metricData.rows.map((row, index) => (
                    <g key={row.label}>
                      <line x1={40 + index * 74} y1="40" x2={40 + index * 74} y2="210" stroke="rgba(255,255,255,0.04)" strokeWidth="1" />
                      <text x={40 + index * 74} y="236" textAnchor="middle" fill="#94a3b8" fontSize="12">
                        {row.label}
                      </text>
                    </g>
                  ))}
                  {chartData.map((series) => {
                    const isActive = series.key === activeChannel;

                    return (
                      <g key={series.key} opacity={isActive ? 1 : 0.38}>
                        <path d={series.path} fill="none" stroke={series.color} strokeWidth={isActive ? 4 : 3} strokeLinecap="round" />
                        {series.values.map((value, index) => {
                          const x = 40 + index * 74;
                          const maxValue = Math.max(...metricData.rows.flatMap((row) => chartChannels.map((channel) => row[channel])));
                          const y = 208 - (value / maxValue) * 150;

                          return (
                            <circle key={`${series.key}-${metricData.rows[index].label}`} cx={x} cy={y} r={index === series.values.length - 1 && isActive ? 7 : 5} fill={series.color} stroke="#020617" strokeWidth="3" />
                          );
                        })}
                      </g>
                    );
                  })}
                </svg>
              </div>

              <div className="mt-4 flex flex-wrap gap-3">
                {chartData.map((series) => {
                  const isActive = series.key === activeChannel;

                  return (
                    <button
                      key={series.key}
                      type="button"
                      onClick={() => setActiveChannel(series.key)}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 ${isActive ? "border-white/20 bg-white/[0.08] text-white" : "border-white/10 bg-white/[0.03] text-slate-300"}`}
                    >
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: series.color }} />
                      <span>{series.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-4 rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-4">
                <div className="flex items-center gap-2 text-sm text-slate-300">
                  <FaChartLine className="text-sky-300" aria-hidden="true" />
                  <span>{dashboard.activeChannelLabel} <strong className="text-white">{activeChannelLabel}</strong></span>
                </div>
                <p className="mt-2 text-sm leading-7 text-slate-300">
                  {dashboard.finalValueLabel} <span className="font-semibold text-white">{formatMetricValue(activeMetric, activeValue, locale)}</span>. {dashboard.finalValueHelp}
                </p>
              </div>
            </div>
          </section>
      </div></div> },
      { id: "budget", label: dashboard.budgetTitle, tone: "dark", content: <div className="dashboard-slide"><div className="dashboard-slide-inner">
          <section className="rounded-[1.5rem] border border-white/10 bg-[linear-gradient(180deg,rgba(18,26,48,0.96)_0%,rgba(8,12,26,0.98)_100%)] p-4 shadow-[0_0_40px_rgba(0,0,0,0.20)] sm:rounded-[2rem] sm:p-5 lg:p-7">
            <p className="text-xs uppercase tracking-[0.28em] text-violet-200">{dashboard.budgetTitle}</p>
            <h2 className="mt-3 text-2xl font-semibold text-white">{dashboard.budgetSubtitle}</h2>
            <p className="mt-2 text-sm leading-7 text-slate-300">{dashboard.budgetDescription}</p>

            <div className="mt-6 flex flex-col items-center gap-6 rounded-[1.25rem] border border-white/10 bg-[#060b17]/80 p-4 sm:rounded-[1.75rem] sm:p-5">
              <div className="relative flex h-44 w-44 items-center justify-center">
                <svg viewBox="0 0 160 160" className="h-44 w-44 -rotate-90">
                  <circle cx="80" cy="80" r="64" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="18" />
                  {donutSegments.map((segment) => (
                    <circle
                      key={segment.name}
                      cx="80"
                      cy="80"
                      r={segment.radius}
                      fill="none"
                      stroke={segment.color}
                      strokeWidth="18"
                      strokeDasharray={segment.dashArray}
                      strokeDashoffset={segment.dashOffset}
                      strokeLinecap="round"
                    />
                  ))}
                </svg>
                <div className="absolute text-center">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{dashboard.budgetMixLabel}</p>
                  <p className="mt-2 text-3xl font-bold text-white">100%</p>
                  <p className="mt-1 text-xs text-slate-400">{dashboard.mediaMixLabel}</p>
                </div>
              </div>

              <div className="w-full space-y-3">
                {budgetMix.map((item) => (
                  <div key={item.name} className="flex items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                      <div>
                        <p className="text-sm font-medium text-white">{item.name}</p>
                        <p className="text-xs text-slate-400">{item.amount}</p>
                      </div>
                    </div>
                    <span className="text-sm font-semibold text-sky-100">{item.share}%</span>
                  </div>
                ))}
              </div>
            </div>
          </section>
      </div></div> },
      { id: "comparison", label: dashboard.comparisonTitle, tone: "light", content: <div className="dashboard-slide"><div className="dashboard-slide-inner">
        <section className="rounded-[1.5rem] border border-white/10 bg-[linear-gradient(180deg,rgba(18,26,48,0.96)_0%,rgba(8,12,26,0.98)_100%)] p-4 shadow-[0_0_40px_rgba(0,0,0,0.20)] sm:rounded-[2rem] sm:p-5 lg:p-7">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.28em] text-violet-200">{dashboard.comparisonTitle}</p>
              <h2 className="mt-3 text-2xl font-semibold text-white">{dashboard.comparisonSubtitle}</h2>
              <p className="mt-2 text-sm leading-7 text-slate-300">{dashboard.comparisonDescription}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {comparisonOptions.map((metric) => {
                const isActive = metric.key === activeComparisonMetric;

                return (
                  <button
                    key={metric.key}
                    type="button"
                    onClick={() => setActiveComparisonMetric(metric.key)}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 ${isActive ? "border border-sky-300/30 bg-sky-300/15 text-sky-100" : "border border-white/10 bg-white/[0.04] text-slate-300 hover:text-white"}`}
                  >
                    {metric.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 grid gap-4 xl:grid-cols-3">
            {channelComparison.map((item) => {
              const isActive = item.name === activeComparisonChannel;
              const displayValue = item[activeComparisonMetric];
              const maxValue = comparisonMaxValue || 1;
              const widthPercent = Math.max(10, Math.round((displayValue / maxValue) * 100));

              return (
                <button key={item.name} type="button" onClick={() => setActiveComparisonChannel(item.name)} className={`rounded-[1.25rem] border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/50 sm:rounded-[1.75rem] sm:p-5 ${isActive ? "border-white/20 bg-white/[0.08]" : "border-white/10 bg-white/[0.04] hover:bg-white/[0.06]"}`}>
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="text-lg font-semibold text-white">{item.name}</h3>
                    <span className="h-3 w-3 rounded-full" style={{ backgroundColor: item.color }} />
                  </div>
                  <div className="mt-4 h-3 rounded-full bg-white/5">
                    <div className="h-full rounded-full transition-all duration-300" style={{ width: `${widthPercent}%`, backgroundColor: item.color }} />
                  </div>
                  <p className="mt-4 break-words text-xl font-bold text-white sm:text-2xl">
                    {formatComparisonValue(activeComparisonMetric, displayValue, locale)}
                  </p>
                  <p className="mt-2 text-sm leading-7 text-slate-300">
                    {comparisonOptions.find((metric) => metric.key === activeComparisonMetric)?.label}
                  </p>
                </button>
              );
            })}
          </div>

          <div className="mt-6 rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-4">
            <p className="text-sm text-slate-300">
              {dashboard.activeChannelLabel} <strong className="text-white">{activeComparisonChannel}</strong>
            </p>
            <p className="mt-2 text-sm leading-7 text-slate-300">
              {dashboard.currentValueLabel} <span className="font-semibold text-white">{formatComparisonValue(activeComparisonMetric, activeComparisonData[activeComparisonMetric], locale)}</span>
            </p>
          </div>
        </section>
      </div></div> },
      { id: "actions", label: dashboard.actionsTitle, tone: "dark", content: <div className="dashboard-slide"><div className="dashboard-slide-inner">
        <section className="grid gap-5 lg:grid-cols-2">
          <div className="flex h-full flex-col rounded-[1.5rem] border border-white/10 bg-[linear-gradient(180deg,rgba(18,26,48,0.96)_0%,rgba(8,12,26,0.98)_100%)] p-4 shadow-[0_0_40px_rgba(0,0,0,0.20)] sm:rounded-[2rem] sm:p-5 lg:p-7">
            <p className="text-xs uppercase tracking-[0.28em] text-violet-200">{dashboard.commentaryTitle}</p>
            <h2 className="mt-3 text-2xl font-semibold text-white">{dashboard.commentarySubtitle}</h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">{dashboard.commentaryDescription}</p>

            <div className="mt-6 grid flex-1 gap-4">
              {insights.map((item) => (
                <article key={item.title} className="rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-4">
                  <h3 className="text-lg font-semibold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-300">{item.description}</p>
                </article>
              ))}
            </div>
          </div>

          <div className="flex h-full flex-col rounded-[1.5rem] border border-white/10 bg-[linear-gradient(180deg,rgba(18,26,48,0.96)_0%,rgba(8,12,26,0.98)_100%)] p-4 shadow-[0_0_40px_rgba(0,0,0,0.20)] sm:rounded-[2rem] sm:p-5 lg:p-7">
            <p className="text-xs uppercase tracking-[0.28em] text-violet-200">{dashboard.actionsTitle}</p>
            <h2 className="mt-3 text-2xl font-semibold text-white">{dashboard.actionsSubtitle}</h2>
            <p className="mt-4 text-sm leading-7 text-slate-300">{dashboard.actionsDescription}</p>

            <div className="mt-6 grid flex-1 gap-4">
              {nextActions.map((item, index) => (
                <div key={item} className="flex gap-4 rounded-[1.5rem] border border-white/10 bg-white/[0.04] p-4">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-sky-300/20 bg-sky-300/10 text-sm font-semibold text-sky-100">
                    0{index + 1}
                  </div>
                  <p className="text-sm leading-7 text-slate-300">{item}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div></div> },
    ]} />
  );
}

export default DashboardDemoPageContent;
