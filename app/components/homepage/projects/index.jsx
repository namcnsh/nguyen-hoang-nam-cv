"use client";

import Link from "next/link";
import { FaArrowRight, FaExternalLinkAlt } from "react-icons/fa";
import { useI18n } from "@/app/components/i18n-provider";
import styles from "./python-reporting-case-study.module.scss";

const panelCopy = {
  vi: {
    1: {
      eyebrow: "CASE STUDY 01 / LANDING PAGE",
      panelTitle: "TRIỂN KHAI LANDING PAGE",
      marker: "360°",
      rows: [
        ["Dự án", "Bất động sản"],
        ["Trải nghiệm", "Phối cảnh 360°"],
        ["Triển khai", "HTML · CSS"],
        ["Phối hợp", "Nội dung và trải nghiệm người dùng"],
        ["Mục tiêu", "Thông tin tư vấn"],
      ],
      panelFoot: "Landing page · dự án bất động sản",
    },
    2: {
      eyebrow: "CASE STUDY 02 / PYTHON REPORTING",
      panelTitle: "LUỒNG BÁO CÁO",
      marker: "PYTHON",
      rows: [
        ["UCI Bank", "Dữ liệu công khai"],
        ["Python", "pandas"],
        ["Tổng hợp", "Kiểm tra chất lượng"],
        ["JSON", "Excel"],
        ["Next.js", "Dashboard"],
      ],
      panelFoot: "UCI Bank Marketing · 41.188 bản ghi · CC BY 4.0",
      secondaryLabel: "Xem quy trình",
      secondaryHref: "/dashboard-demo?view=automation",
    },
    3: {
      eyebrow: "CASE STUDY 03 / SEO GROWTH",
      panelTitle: "CÁCH TIẾP CẬN SEO",
      marker: "SEO",
      rows: [
        ["Technical SEO", "Rà soát kỹ thuật"],
        ["GA4 / GSC", "Phân tích dữ liệu"],
        ["Từ khóa", "Nghiên cứu search intent"],
        ["Nội dung", "Phân tích content gap"],
        ["Theo dõi", "Organic · keyword · lead"],
      ],
      panelFoot: "Website quà tặng mạ vàng · 01/08–31/12/2025",
      secondaryLabel: "Công việc tôi thực hiện",
      secondaryHref: "/seo-growth#strategy",
    },
    4: {
      eyebrow: "CASE STUDY 04 / GOOGLE ADS",
      panelTitle: "TỔNG QUAN CHIẾN DỊCH",
      marker: "GOOGLE ADS",
      rows: [
        ["Sản phẩm", "Phong thủy"],
        ["Kênh", "Search · Display"],
        ["Thời gian", "05/2019–10/2020"],
        ["Chi phí quảng cáo", "17,68 tỷ đồng"],
        ["Lượt chuyển đổi", "105.269"],
      ],
      panelFoot: "Báo cáo theo chiến dịch · 01/05/2019–31/10/2020",
      secondaryLabel: "Xem phạm vi triển khai",
      secondaryHref: "/google-ads-case-study#execution",
    },
  },
  en: {
    1: {
      eyebrow: "CASE STUDY 01 / LANDING PAGE",
      panelTitle: "LANDING PAGE DELIVERY",
      marker: "360°",
      rows: [
        ["Project", "Real estate"],
        ["Experience", "360° perspective"],
        ["Implementation", "HTML · CSS"],
        ["Collaboration", "Content and user experience"],
        ["Goal", "Consultation inquiries"],
      ],
      panelFoot: "Landing page · real estate project",
    },
    2: {
      eyebrow: "CASE STUDY 02 / PYTHON REPORTING",
      panelTitle: "REPORTING WORKFLOW",
      marker: "PYTHON",
      rows: [
        ["UCI Bank", "Public data"],
        ["Python", "pandas"],
        ["Aggregate", "Quality checks"],
        ["JSON", "Excel"],
        ["Next.js", "Dashboard"],
      ],
      panelFoot: "UCI Bank Marketing · 41,188 records · CC BY 4.0",
      secondaryLabel: "View workflow",
      secondaryHref: "/dashboard-demo?view=automation",
    },
    3: {
      eyebrow: "CASE STUDY 03 / SEO GROWTH",
      panelTitle: "SEO APPROACH",
      marker: "SEO",
      rows: [
        ["Technical SEO", "Technical review"],
        ["GA4 / GSC", "Data analysis"],
        ["Keywords", "Search intent research"],
        ["Content", "Content gap analysis"],
        ["Tracking", "Organic · keywords · leads"],
      ],
      panelFoot: "Gold-plated gift website · Aug 1–Dec 31, 2025",
      secondaryLabel: "Work I carried out",
      secondaryHref: "/seo-growth#strategy",
    },
    4: {
      eyebrow: "CASE STUDY 04 / GOOGLE ADS",
      panelTitle: "CAMPAIGN OVERVIEW",
      marker: "GOOGLE ADS",
      rows: [
        ["Product", "Feng shui"],
        ["Channels", "Search · Display"],
        ["Period", "May 2019–October 2020"],
        ["Ad spend", "VND 17.68 billion"],
        ["Conversions", "105,269"],
      ],
      panelFoot: "Campaign report · 01/05/2019–31/10/2020",
      secondaryLabel: "View campaign scope",
      secondaryHref: "/google-ads-case-study#execution",
    },
  },
};

export default function Projects({ projectId }) {
  const { dictionary, locale } = useI18n();
  const project = dictionary.projects.find((item) => item.id === projectId);
  const copy = panelCopy[locale]?.[projectId] ?? panelCopy.en[projectId];
  const { viewDemo } = dictionary.common;

  if (!project || !copy) return null;

  const isExternal = !project.demo.startsWith("/");

  return (
    <section data-section-id="projects" className={styles.projectSection}>
      <article id={`project-${project.id}`} className={styles.card} aria-labelledby={`project-title-${project.id}`}>
        <div className={styles.copy}>
          <div className={styles.topline}>
            <span className={styles.index}>{copy.eyebrow}</span>
            <span className={styles.role}>{project.role}</span>
          </div>
          <h2 id={`project-title-${project.id}`} className={styles.title}>{project.name}</h2>
          <p className={styles.description}>{project.description}</p>
          <ul className={styles.tools} aria-label={locale === "vi" ? "Công cụ và kỹ năng" : "Tools and skills"}>
            {project.tools.map((tool) => <li key={tool}>{tool}</li>)}
          </ul>
          <div className={styles.actions}>
            <Link
              href={project.demo}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
              className={styles.primaryAction}
            >
              {project.ctaLabel ?? viewDemo}
              {isExternal ? <FaExternalLinkAlt aria-hidden="true" /> : <FaArrowRight aria-hidden="true" />}
            </Link>
            {copy.secondaryHref ? (
              <Link href={copy.secondaryHref} className={styles.secondaryAction}>{copy.secondaryLabel}</Link>
            ) : null}
          </div>
        </div>

        <aside className={styles.pipelinePanel} aria-label={copy.panelTitle}>
          <div className={styles.panelHead}>
            <span>{copy.panelTitle}</span>
            <span className={styles.liveMark}><i aria-hidden="true" />{copy.marker}</span>
          </div>
          <ol className={styles.pipeline}>
            {copy.rows.map(([title, detail], index) => (
              <li key={`${title}-${detail}`}>
                <span className={styles.stepNumber}>{String(index + 1).padStart(2, "0")}</span>
                <span className={styles.stepCopy}><strong>{title}</strong><small>{detail}</small></span>
                {index < copy.rows.length - 1 ? <span className={styles.connector} aria-hidden="true" /> : null}
              </li>
            ))}
          </ol>
          <p className={styles.panelFoot}>{copy.panelFoot}</p>
        </aside>
      </article>
    </section>
  );
}
