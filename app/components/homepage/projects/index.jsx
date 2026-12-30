"use client";
import Link from 'next/link';
import { FaArrowRight, FaExternalLinkAlt } from 'react-icons/fa';

import { useI18n } from '@/app/components/i18n-provider';
import styles from './python-reporting-case-study.module.scss';

const pipelineByLocale = {
  vi: [
    ['01', 'UCI Bank', 'Dữ liệu công khai'],
    ['02', 'Python', 'pandas'],
    ['03', 'Tổng hợp', 'Kiểm tra chất lượng'],
    ['04', 'JSON', 'Excel'],
    ['05', 'Next.js', 'Dashboard'],
  ],
  en: [
    ['01', 'UCI Bank', 'Public data'],
    ['02', 'Python', 'pandas'],
    ['03', 'Aggregate', 'Quality checks'],
    ['04', 'JSON', 'Excel'],
    ['05', 'Next.js', 'Dashboard'],
  ],
};

function PythonReportingProjectCard({ project, locale, viewDemo }) {
  const pipeline = pipelineByLocale[locale] ?? pipelineByLocale.en;
  const processLabel = locale === 'vi' ? 'Xem quy trình' : 'View workflow';
  const sourceLabel = locale === 'vi' ? 'UCI Bank Marketing · 41.188 bản ghi · dữ liệu công khai CC BY 4.0' : 'UCI Bank Marketing · 41,188 records · public CC BY 4.0 data';

  return (
    <article id="project-2" className={styles.card}>
      <div className={styles.copy}>
        <div className={styles.topline}>
          <span className={styles.index}>#02 / PYTHON REPORTING</span>
          <span className={styles.role}>{project.role}</span>
        </div>
        <h3 className={styles.title}>{project.name}</h3>
        <p className={styles.description}>{project.description}</p>
        <p className={styles.source}>{sourceLabel}</p>
        <ul className={styles.tools} aria-label={locale === 'vi' ? 'Công nghệ' : 'Technologies'}>
          {project.tools.map((tool) => <li key={tool}>{tool}</li>)}
        </ul>
        <div className={styles.actions}>
          <Link href="/dashboard-demo" className={styles.primaryAction}>
            {project.ctaLabel ?? viewDemo}<FaArrowRight aria-hidden="true" />
          </Link>
          <Link href="/dashboard-demo#automation" className={styles.secondaryAction}>{processLabel}</Link>
        </div>
      </div>

      <div className={styles.pipelinePanel} aria-label={locale === 'vi' ? 'Các bước tự động hoá' : 'Automation pipeline'}>
        <div className={styles.panelHead}>
          <span>{locale === 'vi' ? 'LUỒNG BÁO CÁO' : 'REPORTING WORKFLOW'}</span>
          <span className={styles.liveMark}><i />PYTHON</span>
        </div>
        <ol className={styles.pipeline}>
          {pipeline.map(([number, title, detail], index) => (
            <li key={number}>
              <span className={styles.stepNumber}>{number}</span>
              <span className={styles.stepCopy}><strong>{title}</strong><small>{detail}</small></span>
              {index < pipeline.length - 1 ? <span className={styles.connector} aria-hidden="true" /> : null}
            </li>
          ))}
        </ol>
        <p className={styles.panelFoot}>{locale === 'vi' ? 'Nguồn UCI · pipeline có thể chạy lại' : 'UCI source · repeatable pipeline'}</p>
      </div>
    </article>
  );
}

const Projects = () => {
  const { dictionary, locale } = useI18n();
  const { sections } = dictionary.home;
  const { viewDemo } = dictionary.common;
  const displayedProjects = dictionary.projects.slice(0, 4).sort((left, right) => Number(left.id === 2) - Number(right.id === 2));

  return (
    <section data-section-id="projects" className="relative z-50 my-12 lg:my-24">
      <div className="mb-8 flex items-center gap-4">
        <span className="rounded-full border border-violet-400/30 bg-violet-500/10 px-4 py-2 text-xs font-semibold uppercase tracking-[0.28em] text-violet-100">
          {sections.projects}
        </span>
        <span className="h-px flex-1 bg-gradient-to-r from-violet-500/40 to-transparent" />
      </div>

      <div className={styles.projectGrid}>
        {displayedProjects.map((project) => {
          if (project.id === 2) {
            return <PythonReportingProjectCard key={project.id} project={project} locale={locale} viewDemo={viewDemo} />;
          }
          const demoHref = project.demo;
          return (
          <article
            id={`project-${project.id}`}
            key={project.id}
            className="relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-[linear-gradient(180deg,rgba(14,18,36,0.92)_0%,rgba(8,10,24,0.98)_100%)] p-6 shadow-[0_0_40px_rgba(0,0,0,0.20)] lg:p-8"
          >
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-violet-400/50 to-transparent" />
            <div className="relative">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
                <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-200">
                  #{project.id}
                </span>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                  {project.role}
                </p>
              </div>

              <h3 className="text-2xl font-semibold leading-tight text-white md:text-3xl">
                {project.name}
              </h3>
              <p className="mt-4 text-sm leading-7 text-slate-300 md:text-base">
                {project.description}
              </p>

              <div className="mt-6 flex flex-wrap gap-2">
                {project.tools.map((tool) => (
                  <span
                    key={tool}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200"
                  >
                    {tool}
                  </span>
                ))}
              </div>

                {demoHref ? (
                  <div className="mt-6 border-t border-white/10 pt-5">
                    <Link
                      href={demoHref}
                      target={demoHref.startsWith("/") ? undefined : "_blank"}
                      rel={demoHref.startsWith("/") ? undefined : "noopener noreferrer"}
                      className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-[#070913] outline-none transition focus-visible:ring-2 focus-visible:ring-teal-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#080a18]"
                    >
                    <span>{project.ctaLabel ?? viewDemo}</span>
                    {demoHref.startsWith("/") ? <FaArrowRight size={12} aria-hidden="true" /> : <FaExternalLinkAlt size={12} aria-hidden="true" />}
                  </Link>
                </div>
              ) : null}
            </div>
          </article>
          );
        })}
      </div>
    </section>
  );
};

export default Projects;
