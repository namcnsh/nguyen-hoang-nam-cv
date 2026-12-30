"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FaFacebook, FaGithub, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import { FiDownload, FiMenu, FiX } from "react-icons/fi";
import ContactForm from "./homepage/contact/contact-form";
import { useI18n } from "./i18n-provider";
import styles from "./full-page-shell.module.scss";

const socialIcons = {
  github: FaGithub,
  linkedIn: FaLinkedinIn,
  facebook: FaFacebook,
  twitter: FaXTwitter,
};

function decodeHash(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return "";
  }
}

function readHash(sections) {
  if (typeof window === "undefined") return 0;
  const hash = decodeHash(window.location.hash.slice(1));
  const index = sections.findIndex((section) => section.id === hash || section.aliases?.includes(hash));
  return Math.max(0, index);
}

function isAtScrollBoundary(content, direction) {
  if (!content) return true;
  const maxScroll = Math.max(0, content.scrollHeight - content.clientHeight);
  if (maxScroll <= 2) return true;
  return direction > 0 ? maxScroll - content.scrollTop <= 2 : content.scrollTop <= 2;
}

export default function FullPageShell({ sections, className = "" }) {
  const { dictionary, locale, setLocale } = useI18n();
  const stageRef = useRef(null);
  const menuRef = useRef(null);
  const contactDialogRef = useRef(null);
  const sectionsRef = useRef(sections);
  const menuButtonRef = useRef(null);
  const touchStartRef = useRef(null);
  const lockRef = useRef(false);
  const lastWheelAtRef = useRef(0);
  const wheelStartedAtBoundaryRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);

  useEffect(() => {
    sectionsRef.current = sections;
  }, [sections]);

  const activeSection = sections[activeIndex];
  const menuEntries = useMemo(() => {
    const entries = [];
    const groups = new Map();
    sections.forEach((section, index) => {
      if (!section.menuGroup) {
        entries.push({ key: section.id, label: section.label, targetIndex: index, sectionIndexes: [index] });
        return;
      }
      const group = groups.get(section.menuGroup.id);
      if (group) {
        group.sectionIndexes.push(index);
        return;
      }
      const entry = {
        key: section.menuGroup.id,
        label: section.menuGroup.label,
        targetIndex: index,
        sectionIndexes: [index],
      };
      groups.set(section.menuGroup.id, entry);
      entries.push(entry);
    });
    return entries;
  }, [sections]);
  const pushSectionHistory = useCallback((index) => {
    const section = sectionsRef.current[index];
    if (typeof window === "undefined" || !section) return;
    const url = new URL(window.location.href);
    url.hash = section.id;
    url.searchParams.delete("panel");
    const currentState = window.history.state && typeof window.history.state === "object" ? window.history.state : {};
    window.history.pushState({ ...currentState, portfolioSection: section.id }, "", `${url.pathname}${url.search}${url.hash}`);
  }, []);

  const goTo = useCallback((nextIndex, { updateHistory = true, focus = false, resetScroll = false } = {}) => {
    const bounded = Math.max(0, Math.min(sectionsRef.current.length - 1, nextIndex));
    const section = sectionsRef.current[bounded];
    if (!section) return;
    if (stageRef.current) stageRef.current.scrollTop = 0;
    setActiveIndex(bounded);
    if (updateHistory) pushSectionHistory(bounded);
    if (focus) {
      window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
        const slide = stageRef.current?.querySelector(`[data-slide-id="${CSS.escape(section.id)}"]`);
        const content = slide?.querySelector("[data-slide-content]");
        if (resetScroll && content) content.scrollTop = 0;
        const heading = slide?.querySelector("h1, h2, h3");
        if (heading) {
          heading.setAttribute("tabindex", "-1");
          heading.focus({ preventScroll: true });
        } else {
          content?.focus({ preventScroll: true });
        }
      }));
    }
  }, [pushSectionHistory]);

  const move = useCallback((direction) => {
    const nextSection = activeIndex + direction;
    if (nextSection < 0 || nextSection >= sectionsRef.current.length || lockRef.current) return;
    lockRef.current = true;
    goTo(nextSection);
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 500;
    window.setTimeout(() => { lockRef.current = false; }, duration);
  }, [activeIndex, goTo]);

  useEffect(() => {
    const syncHistory = () => {
      const hash = typeof window === "undefined" ? "" : decodeHash(window.location.hash.slice(1));
      if (stageRef.current) stageRef.current.scrollTop = 0;
      setActiveIndex(readHash(sectionsRef.current));
      setContactOpen(hash === "contact");
    };
    const initialSync = window.requestAnimationFrame(syncHistory);
    window.addEventListener("popstate", syncHistory);
    window.addEventListener("hashchange", syncHistory);
    return () => {
      window.cancelAnimationFrame(initialSync);
      window.removeEventListener("popstate", syncHistory);
      window.removeEventListener("hashchange", syncHistory);
    };
  }, []);

  useEffect(() => {
    const dialog = contactDialogRef.current;
    if (!dialog) return;
    if (contactOpen && !dialog.open) dialog.showModal();
    if (!contactOpen && dialog.open) dialog.close();
  }, [contactOpen]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const frame = window.requestAnimationFrame(() => menuRef.current?.querySelector("button:not([disabled])")?.focus());
    const trapFocus = (event) => {
      if (event.key !== "Tab") return;
      const focusable = menuRef.current?.querySelectorAll("a[href], button:not([disabled])");
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", trapFocus);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("keydown", trapFocus);
    };
  }, [menuOpen]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return undefined;
    const onWheel = (event) => {
      if (menuOpen || event.ctrlKey) return;
      if (event.target instanceof Element && event.target.closest("[data-fullpage-interactive]")) return;
      if (Math.abs(event.deltaY) < Math.abs(event.deltaX) || Math.abs(event.deltaY) < 8) return;
      const direction = Math.sign(event.deltaY);
      const content = event.target instanceof Element ? event.target.closest("[data-slide-content]") : null;
      const atBoundary = isAtScrollBoundary(content, direction);
      const now = performance.now();
      const startsNewIntent = now - lastWheelAtRef.current > 180;
      if (startsNewIntent) wheelStartedAtBoundaryRef.current = atBoundary;
      lastWheelAtRef.current = now;
      if (!atBoundary) return;
      event.preventDefault();
      if (startsNewIntent && wheelStartedAtBoundaryRef.current) move(direction);
    };
    stage.addEventListener("wheel", onWheel, { passive: false });
    return () => stage.removeEventListener("wheel", onWheel);
  }, [menuOpen, move]);

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
        return;
      }
      if (menuOpen || event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.matches("input, textarea, select, [data-arrow-keys]") || target.closest("[role='dialog'], [data-fullpage-interactive]"))) return;
      if (event.key === "Home") {
        event.preventDefault();
        goTo(0, { focus: true, resetScroll: true });
        return;
      }
      if (event.key === "End") {
        event.preventDefault();
        goTo(sectionsRef.current.length - 1, { focus: true, resetScroll: true });
        return;
      }
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        move(event.key === "ArrowRight" ? 1 : -1);
        return;
      }
      const verticalMoves = { ArrowDown: 1, PageDown: 1, ArrowUp: -1, PageUp: -1 };
      const direction = verticalMoves[event.key];
      if (!direction) return;
      const content = target instanceof Element
        ? target.closest("[data-slide-content]") ?? stageRef.current?.querySelector(`[data-slide-id="${CSS.escape(sectionsRef.current[activeIndex]?.id ?? "")}"] [data-slide-content]`)
        : stageRef.current?.querySelector(`[data-slide-id="${CSS.escape(sectionsRef.current[activeIndex]?.id ?? "")}"] [data-slide-content]`);
      event.preventDefault();
      if (!isAtScrollBoundary(content, direction)) {
        const amount = event.key.startsWith("Page") ? Math.max(48, content.clientHeight * 0.85) : 48;
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) content.scrollTop += direction * amount;
        else content.scrollBy({ top: direction * amount, behavior: "smooth" });
        return;
      }
      move(direction);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, goTo, menuOpen, move]);

  const onTouchStart = (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const content = target?.closest("[data-slide-content]");
    const interactive = Boolean(target?.closest("a, button, input, textarea, select, [data-fullpage-interactive]"));
    touchStartRef.current = {
      x: event.touches[0]?.clientX ?? null,
      y: event.touches[0]?.clientY ?? null,
      interactive,
      atTop: content ? isAtScrollBoundary(content, -1) : true,
      atBottom: content ? isAtScrollBoundary(content, 1) : true,
    };
  };

  const onTouchEnd = (event) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (start?.x == null || start.y == null || start.interactive || menuOpen) return;
    const end = event.changedTouches[0];
    const dx = (end?.clientX ?? start.x) - start.x;
    const dy = (end?.clientY ?? start.y) - start.y;
    if (Math.abs(dy) < 50 || Math.abs(dy) <= Math.abs(dx)) return;
    if (dy < 0 && start.atBottom) move(1);
    if (dy > 0 && start.atTop) move(-1);
  };

  const personal = dictionary.personal;
  const nav = dictionary.nav;
  const socials = useMemo(() => Object.entries(socialIcons)
    .map(([key, Icon]) => ({ key, Icon, href: personal[key], label: key === "linkedIn" ? "LinkedIn" : key === "github" ? "GitHub" : key === "facebook" ? "Facebook" : "X" }))
    .filter((item) => item.href), [personal]);

  const openContactDialog = () => {
    setMenuOpen(false);
    const url = new URL(window.location.href);
    const currentState = window.history.state && typeof window.history.state === "object" ? window.history.state : {};
    if (decodeHash(url.hash.slice(1)) !== "contact") {
      url.hash = "contact";
      window.history.pushState({ ...currentState, portfolioContact: true }, "", `${url.pathname}${url.search}${url.hash}`);
    }
    setContactOpen(true);
  };

  const handleClickCapture = (event) => {
    const link = event.target instanceof Element ? event.target.closest("a[href^='#']") : null;
    if (!link) return;
    const hash = decodeHash(link.getAttribute("href").slice(1));
    if (hash === "contact") {
      event.preventDefault();
      openContactDialog();
      return;
    }
    const targetIndex = sections.findIndex((section) => section.id === hash || section.aliases?.includes(hash));
    if (targetIndex < 0) return;
    event.preventDefault();
    setMenuOpen(false);
    goTo(targetIndex, { focus: true, resetScroll: true });
  };

  return (
    <main className={`${styles.shell} ${styles[`tone-${activeSection?.tone ?? "dark"}`]} ${className}`}>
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
        <div className={styles.track} style={{ transform: `translate3d(0, -${activeIndex * 100}%, 0)` }}>
          {sections.map((section, index) => {
            return (
              <div key={section.id} data-slide-id={section.id} data-slide-index={index} data-slide-tone={section.tone} aria-hidden={index !== activeIndex} inert={index !== activeIndex || menuOpen} className={`${styles.slide} ${section.tone === "light" ? styles.slideLight : styles.slideDark} ${index === activeIndex ? styles.slideActive : ""}`}>
                <div data-slide-content className={styles.slideContent} tabIndex={index === activeIndex ? 0 : -1}>{section.content}</div>
              </div>
            );
          })}
        </div>
      </div>

      <footer className={styles.footer} inert={menuOpen}>
        <div className={styles.socials} aria-label={dictionary.contact.socialLabel}>
          {socials.map(({ key, Icon, href, label }) => <a key={key} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}><Icon aria-hidden="true" /></a>)}
        </div>
        <p className={styles.copyright}>{dictionary.footer.copyrightPrefix} {dictionary.footer.copyright}</p>
      </footer>

      <nav className={styles.progress} aria-label={nav.sectionsLabel} inert={menuOpen}>
        {sections.map((section, index) => (
          <button key={section.id} type="button" aria-label={section.label} aria-current={index === activeIndex ? "step" : undefined} title={section.label} className={index === activeIndex ? styles.progressActive : ""} onClick={() => { setMenuOpen(false); goTo(index, { focus: true, resetScroll: true }); }} />
        ))}
      </nav>

      <div className={`${styles.menuBackdrop} ${menuOpen ? styles.menuBackdropOpen : ""}`} onClick={() => { setMenuOpen(false); menuButtonRef.current?.focus(); }} aria-hidden="true" />
      <nav ref={menuRef} id="portfolio-fullpage-menu" role="dialog" aria-modal="true" className={`${styles.menuPanel} ${menuOpen ? styles.menuPanelOpen : ""}`} aria-label={nav.sectionsLabel} aria-hidden={!menuOpen} inert={!menuOpen}>
        <div className={styles.menuLanguages} role="group" aria-label={nav.languageLabel}>
          {[{ value: "vi", label: "VI" }, { value: "en", label: "EN" }].map((item) => <button key={item.value} type="button" aria-pressed={locale === item.value} onClick={() => setLocale(item.value)}>{item.label}</button>)}
        </div>
        <ol className={styles.menuItems}>
          {menuEntries.map((entry) => <li key={entry.key}><button type="button" aria-current={entry.sectionIndexes.includes(activeIndex) ? "step" : undefined} onClick={() => { setMenuOpen(false); goTo(entry.targetIndex, { focus: true, resetScroll: true }); }}>{entry.label}</button></li>)}
        </ol>
        <button type="button" className={styles.menuContact} onClick={openContactDialog}>{dictionary.home.hero.contactCta}</button>
        <div className={styles.menuSocials}>{socials.map(({ key, Icon, href, label }) => <a key={key} href={href} target="_blank" rel="noopener noreferrer" aria-label={label}><Icon aria-hidden="true" /></a>)}</div>
      </nav>

      <dialog
        ref={contactDialogRef}
        className={styles.contactDialog}
        aria-labelledby="portfolio-contact-title"
        onClose={() => {
          setContactOpen(false);
          const url = new URL(window.location.href);
          if (decodeHash(url.hash.slice(1)) !== "contact") return;
          const currentState = window.history.state && typeof window.history.state === "object" ? window.history.state : {};
          if (currentState.portfolioContact) {
            window.history.back();
            return;
          }
          const section = sectionsRef.current[activeIndex];
          url.hash = section?.id ?? "";
          window.history.replaceState({ ...currentState, portfolioSection: section?.id }, "", `${url.pathname}${url.search}${url.hash}`);
        }}
      >
        <div className={styles.contactDialogHeader}>
          <h2 id="portfolio-contact-title">{dictionary.contact.formTitle}</h2>
          <button type="button" className={styles.contactDialogClose} aria-label={nav.closeContactLabel} onClick={() => contactDialogRef.current?.close()}>
            <FiX aria-hidden="true" />
          </button>
        </div>
        <ContactForm />
      </dialog>
    </main>
  );
}
