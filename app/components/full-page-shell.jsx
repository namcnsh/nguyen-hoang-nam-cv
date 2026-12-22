"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { FaFacebook, FaGithub, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import { FiDownload, FiMenu, FiX } from "react-icons/fi";
import { useI18n } from "./i18n-provider";
import styles from "./full-page-shell.module.scss";

const socialIcons = {
  github: FaGithub,
  linkedIn: FaLinkedinIn,
  facebook: FaFacebook,
  twitter: FaXTwitter,
};

function readHash(sections) {
  if (typeof window === "undefined") return 0;
  let hash = window.location.hash.slice(1);
  try { hash = decodeURIComponent(hash); } catch { return 0; }
  const exact = sections.findIndex((section) => section.id === hash);
  if (exact >= 0) return exact;
  return sections.findIndex((section) => section.aliases?.includes(hash)) >= 0
    ? sections.findIndex((section) => section.aliases?.includes(hash))
    : 0;
}

export default function FullPageShell({ sections, className = "" }) {
  const { dictionary, locale, setLocale } = useI18n();
  const stageRef = useRef(null);
  const sectionsRef = useRef(sections);
  const menuButtonRef = useRef(null);
  const touchStartRef = useRef(null);
  const lockRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    sectionsRef.current = sections;
  }, [sections]);

  const goTo = useCallback((nextIndex, { updateHistory = true, focus = false } = {}) => {
    const bounded = Math.max(0, Math.min(sections.length - 1, nextIndex));
    if (stageRef.current) stageRef.current.scrollTop = 0;
    setActiveIndex(bounded);
    if (updateHistory && typeof window !== "undefined") {
      const hash = `#${sections[bounded].id}`;
      if (window.location.hash !== hash) window.history.pushState(null, "", hash);
    }
    if (focus) {
      window.requestAnimationFrame(() => {
        const slide = stageRef.current?.querySelector(`[data-slide-id="${CSS.escape(sections[bounded].id)}"]`);
        const heading = slide?.querySelector("h1, h2, h3");
        if (heading) {
          heading.setAttribute("tabindex", "-1");
          heading.focus();
        } else {
          slide?.querySelector("[data-slide-content]")?.focus();
        }
      });
    }
  }, [sections]);

  useEffect(() => {
    const syncHash = () => {
      if (stageRef.current) stageRef.current.scrollTop = 0;
      setActiveIndex(readHash(sectionsRef.current));
    };
    const initialSync = window.requestAnimationFrame(syncHash);
    window.addEventListener("popstate", syncHash);
    window.addEventListener("hashchange", syncHash);
    return () => {
      window.cancelAnimationFrame(initialSync);
      window.removeEventListener("popstate", syncHash);
      window.removeEventListener("hashchange", syncHash);
    };
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;

    const onWheel = (event) => {
      if (menuOpen || document.querySelector("[role='dialog'][aria-modal='true']")) return;
      if (Math.abs(event.deltaY) < 8) return;
      const scrollArea = event.target instanceof Element ? event.target.closest("[data-slide-content]") : null;
      const direction = Math.sign(event.deltaY);
      if (scrollArea) {
        const atTop = scrollArea.scrollTop <= 2;
        const atBottom = scrollArea.scrollTop + scrollArea.clientHeight >= scrollArea.scrollHeight - 2;
        if ((direction < 0 && !atTop) || (direction > 0 && !atBottom)) return;
      }
      event.preventDefault();
      if (lockRef.current) return;
      lockRef.current = true;
      goTo(activeIndex + direction);
      window.setTimeout(() => { lockRef.current = false; }, 300);
    };

    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [activeIndex, goTo, menuOpen]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (menuOpen || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.matches("input, textarea, select, [data-arrow-keys]") || target.closest("[role='dialog']"))) return;
      const moves = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1, Home: -activeIndex, End: sections.length - 1 - activeIndex };
      if (!(event.key in moves)) return;
      event.preventDefault();
      goTo(activeIndex + moves[event.key], { focus: true });
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, goTo, menuOpen, sections.length]);

  const onTouchStart = (event) => {
    touchStartRef.current = event.touches[0]?.clientY ?? null;
  };

  const onTouchEnd = (event) => {
    const startY = touchStartRef.current;
    const endY = event.changedTouches[0]?.clientY;
    touchStartRef.current = null;
    if (startY == null || endY == null || menuOpen || document.querySelector("[role='dialog'][aria-modal='true']")) return;
    const delta = startY - endY;
    if (Math.abs(delta) < 50 || lockRef.current) return;
    const area = event.target instanceof Element ? event.target.closest("[data-slide-content]") : null;
    if (area) {
      const atTop = area.scrollTop <= 2;
      const atBottom = area.scrollTop + area.clientHeight >= area.scrollHeight - 2;
      if ((delta < 0 && !atTop) || (delta > 0 && !atBottom)) return;
    }
    lockRef.current = true;
    goTo(activeIndex + (delta > 0 ? 1 : -1));
    window.setTimeout(() => { lockRef.current = false; }, 300);
  };

  const personal = dictionary.personal;
  const nav = dictionary.nav;
  const socials = Object.entries(socialIcons)
    .map(([key, Icon]) => ({ key, Icon, href: personal[key], label: key === "linkedIn" ? "LinkedIn" : key === "github" ? "GitHub" : key === "facebook" ? "Facebook" : "X" }))
    .filter((item) => item.href);
  const activeTone = sections[activeIndex]?.tone ?? "dark";
  const handleClickCapture = (event) => {
    const link = event.target instanceof Element ? event.target.closest("a[href^='#']") : null;
    if (!link) return;
    let hash = link.getAttribute("href").slice(1);
    try { hash = decodeURIComponent(hash); } catch { return; }
    const index = sections.findIndex((section) => section.id === hash || section.aliases?.includes(hash));
    if (index < 0) return;
    event.preventDefault();
    setMenuOpen(false);
    goTo(index, { focus: true });
  };

  return (
    <main className={`${styles.shell} ${styles[`tone-${activeTone}`]} ${className}`}>
      <header className={styles.header}>
        <Link href="/" className={styles.wordmark} aria-label={nav.homeAriaLabel}>{personal.name}</Link>
        <div className={styles.headerContact}>
          <a href={`tel:${personal.phone}`}>{personal.phone}</a>
          <a href={`mailto:${personal.email}`}>{personal.email}</a>
        </div>
        <a className={styles.resumeButton} href={personal.resume} download aria-label={nav.downloadResumeLabel}>
          <FiDownload aria-hidden="true" />
          <span>{nav.downloadResumeLabel}</span>
        </a>
        <button ref={menuButtonRef} type="button" className={styles.menuToggle} aria-label={menuOpen ? nav.closeMenuAriaLabel : nav.openMenuAriaLabel} aria-expanded={menuOpen} aria-controls="portfolio-fullpage-menu" onClick={() => setMenuOpen((open) => !open)}>
          {menuOpen ? <FiX size={25} aria-hidden="true" /> : <FiMenu size={25} aria-hidden="true" />}
        </button>
      </header>

      <div ref={stageRef} className={styles.stage} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd} onClickCapture={handleClickCapture}>
        <div className={styles.track} style={{ transform: `translate3d(0, -${activeIndex * 100}dvh, 0)` }}>
          {sections.map((section, index) => (
            <div key={section.id} data-slide-id={section.id} data-slide-index={index} data-slide-tone={section.tone} aria-hidden={index !== activeIndex} inert={index !== activeIndex} className={`${styles.slide} ${section.tone === "light" ? styles.slideLight : styles.slideDark} ${index === activeIndex ? styles.slideActive : ""}`}>
              <div data-slide-content className={styles.slideContent} tabIndex={index === activeIndex ? 0 : -1}>
                {section.content}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className={styles.socials} aria-label={dictionary.contact.socialLabel}>
        {socials.map(({ key, Icon, href, label }) => <a key={key} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}><Icon aria-hidden="true" /></a>)}
      </div>
      <p className={styles.copyright}>{dictionary.footer.copyrightPrefix} {dictionary.footer.copyright}</p>

      <nav className={styles.progress} aria-label={nav.sectionsLabel}>
        {sections.map((section, index) => (
          <button key={section.id} type="button" aria-label={section.label} aria-current={index === activeIndex ? "step" : undefined} title={section.label} className={index === activeIndex ? styles.progressActive : ""} onClick={() => { setMenuOpen(false); goTo(index, { focus: true }); }} />
        ))}
      </nav>

      <div className={`${styles.menuBackdrop} ${menuOpen ? styles.menuBackdropOpen : ""}`} onClick={() => { setMenuOpen(false); menuButtonRef.current?.focus(); }} aria-hidden="true" />
      <nav id="portfolio-fullpage-menu" className={`${styles.menuPanel} ${menuOpen ? styles.menuPanelOpen : ""}`} aria-label={nav.sectionsLabel} aria-hidden={!menuOpen}>
        <div className={styles.menuLanguages} role="group" aria-label={nav.languageLabel}>
          {[{ value: "vi", label: "VI" }, { value: "en", label: "EN" }].map((item) => <button key={item.value} type="button" aria-pressed={locale === item.value} onClick={() => setLocale(item.value)}>{item.label}</button>)}
        </div>
        <ol className={styles.menuItems}>
          {sections.map((section, index) => <li key={section.id}><button type="button" aria-current={index === activeIndex ? "step" : undefined} onClick={() => { setMenuOpen(false); goTo(index, { focus: true }); }}>{section.label}</button></li>)}
        </ol>
        <div className={styles.menuSocials}>{socials.map(({ key, Icon, href, label }) => <a key={key} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}><Icon aria-hidden="true" /></a>)}</div>
      </nav>
    </main>
  );
}
