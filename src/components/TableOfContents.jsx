"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronUp } from "lucide-react";
import { WORDS_PER_MINUTE } from "@/utils/readingTime";

// Ring circumference for r = 8
const RING = 2 * Math.PI * 8;

// Height of the sticky navbar; headings land just below it
const NAV_HEIGHT = 64;

const PANEL_WIDTH = 288;

// Just right of the text column, but clear of the breakout figures, which on
// desktop span min(1120px, 100vw - 640px)
const RAIL_LEFT = "max(calc(50% + 24.5rem), calc(50% + min(35rem, 50vw - 20rem) + 1.5rem))";

// Desktop with a mouse: a rail of dashes beside the text, one per section and as
// long as the section, that opens into the list on hover. Touch screens: a pill
// at the bottom that opens the list as a sheet.
export default function TableOfContents({ headings, readingTime }) {
  const [activeIndex, setActiveIndex] = useState(-1);
  const [progress, setProgress] = useState(0);
  const [inArticle, setInArticle] = useState(false);
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(false);
  const [flip, setFlip] = useState(false);
  const [useRail, setUseRail] = useState(false);
  const railRef = useRef(null);
  const panelRef = useRef(null);
  const openedAtRef = useRef(null);
  const hoverTimerRef = useRef(null);

  // Number the top-level sections; deeper headings sit under them unnumbered
  const items = useMemo(() => {
    if (!headings?.length) return [];
    const topLevel = Math.min(...headings.map((h) => h.level));
    let number = 0;
    const counted = headings.map((heading, i) => {
      const isTop = heading.level === topLevel;
      if (isTop) number += 1;
      let words = heading.words ?? 0;
      if (isTop) {
        for (let j = i + 1; j < headings.length && headings[j].level > topLevel; j++) {
          words += headings[j].words ?? 0;
        }
      }
      return {
        ...heading,
        isTop,
        depth: heading.level - topLevel,
        number: String(number).padStart(2, "0"),
        sectionWords: words,
        minutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
      };
    });
    const longest = Math.max(1, ...counted.map((item) => item.sectionWords));
    return counted.map((item) => {
      const ratio = item.sectionWords / longest;
      return { ...item, dash: Math.round(item.isTop ? 14 + 18 * ratio : 8 + 10 * ratio) };
    });
  }, [headings]);

  // The rail needs a pointer that can hover
  useEffect(() => {
    const query = window.matchMedia("(min-width: 1024px) and (hover: hover)");
    const sync = () => setUseRail(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  // Track the current section, reading progress and whether the body is on screen
  useEffect(() => {
    if (!items.length) return;
    const article = document.getElementById("article-content");
    const elements = items.map(({ id }) => document.getElementById(id));
    let frame = 0;

    const update = () => {
      frame = 0;

      // A heading becomes current once it rises into the top quarter of the screen
      const line = NAV_HEIGHT + Math.min(window.innerHeight * 0.25, 200);
      let index = -1;
      elements.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= line) index = i;
      });

      if (article) {
        const rect = article.getBoundingClientRect();
        const readable = rect.height - (window.innerHeight - NAV_HEIGHT);
        const value = readable > 0 ? (NAV_HEIGHT - rect.top) / readable : 1;
        setProgress(Math.round(Math.min(Math.max(value, 0), 1) * 200) / 200);
        setInArticle(rect.top <= NAV_HEIGHT && rect.bottom > NAV_HEIGHT + 160);
        // The last sections may never reach the top, so the end of the article counts as them
        if (rect.bottom <= window.innerHeight) index = elements.length - 1;
      }
      setActiveIndex(index);

      if (openedAtRef.current !== null && Math.abs(window.scrollY - openedAtRef.current) > 48) {
        setOpen(false);
      }
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [items]);

  // T toggles the contents, Esc closes them
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpen(false);
        setHover(false);
        return;
      }
      if (e.key.toLowerCase() !== "t" || e.repeat || e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target;
      if (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)) return;
      setOpen((value) => !value);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Scrolling the page closes contents opened by key or tap; opening them focuses the current section
  useEffect(() => {
    openedAtRef.current = open ? window.scrollY : null;
    if (open) {
      const target =
        panelRef.current?.querySelector('[data-active="true"]') ||
        panelRef.current?.querySelector("a, button");
      target?.focus({ preventScroll: true });
    }
  }, [open, useRail]);

  useEffect(() => () => clearTimeout(hoverTimerRef.current), []);

  if (!items.length) return null;

  const goTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const y = el.getBoundingClientRect().top + window.scrollY - NAV_HEIGHT - 16;
    setOpen(false);
    setHover(false);
    window.scrollTo({ top: y, behavior: reduceMotion ? "auto" : "smooth" });
    history.replaceState(null, "", `#${id}`);
  };

  const showPanel = () => {
    clearTimeout(hoverTimerRef.current);
    // Open towards the text when there is no room to the right (the panel starts 8px left of the rail)
    const left = railRef.current?.getBoundingClientRect().left ?? 0;
    setFlip(left + PANEL_WIDTH > document.documentElement.clientWidth);
    setHover(true);
  };

  const hidePanel = () => {
    clearTimeout(hoverTimerRef.current);
    hoverTimerRef.current = setTimeout(() => setHover(false), 150);
  };

  const active = items[activeIndex];
  const section = active
    ? active.isTop
      ? active
      : items.slice(0, activeIndex).findLast((item) => item.isTop)
    : null;
  const label = active ? active.text : "Contents";
  const totalMinutes =
    readingTime ||
    Math.max(1, Math.round(items.reduce((sum, item) => sum + (item.words ?? 0), 0) / WORDS_PER_MINUTE));
  const minutesLeft = Math.max(1, Math.ceil(totalMinutes * (1 - progress)));
  const sectionCount = items.filter((item) => item.isTop).length;

  // Read sections stay lit, the current one is brightest, the rest are faint
  const dashColor = (i) =>
    i === activeIndex
      ? "bg-black dark:bg-white"
      : i < activeIndex
        ? "bg-gray-400 dark:bg-white/50"
        : "bg-gray-200 dark:bg-white/20";

  const textColor = (i) =>
    i === activeIndex
      ? "text-black dark:text-white"
      : i < activeIndex
        ? "font-light text-gray-500 dark:text-white/50"
        : "font-light text-gray-800 dark:text-white/80";

  if (useRail) {
    const panelOpen = hover || open;
    return (
      <nav
        ref={railRef}
        aria-label="On this page"
        onMouseEnter={showPanel}
        onMouseLeave={hidePanel}
        onFocus={showPanel}
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) hidePanel();
        }}
        className={`fixed top-1/2 -translate-y-1/2 z-30 transition-opacity duration-300 ${
          inArticle || panelOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        style={{ left: RAIL_LEFT }}
      >
        <button type="button" onClick={() => setOpen(true)} tabIndex={inArticle ? 0 : -1} className="sr-only">
          Open contents
        </button>

        <ul
          aria-hidden="true"
          className={`flex flex-col py-3 pl-2 pr-6 transition-opacity duration-150 ${panelOpen ? "opacity-0" : "opacity-100"}`}
        >
          {items.map((item, i) => (
            <li key={item.id} className="flex items-center h-3.5">
              <span
                className={`block h-0.5 rounded-full transition-colors duration-300 ${dashColor(i)}`}
                style={{ width: item.dash, marginLeft: item.depth * 6 }}
              />
            </li>
          ))}
        </ul>

        {panelOpen && (
          <div className={`absolute top-1/2 -translate-y-1/2 ${flip ? "right-0" : "-left-2"}`}>
            <div
              id="toc-panel"
              ref={panelRef}
              style={{ width: PANEL_WIDTH }}
              className="flex flex-col max-h-[80vh] px-2 pt-3 pb-2.5 rounded-xl border border-gray-200 bg-white shadow-xl shadow-black/10 dark:border-[#222] dark:bg-[#0b0b0b] dark:shadow-black/70 animate-in fade-in zoom-in-95 duration-150 motion-reduce:animate-none"
            >
              <p className="flex-none px-2.5 pb-2.5 font-mono text-[10.5px] tracking-[0.18em] uppercase text-gray-500 dark:text-white/50">
                On this page
              </p>
              <ul className="min-h-0 overflow-y-auto custom-scrollbar">
                {items.map((item, i) => {
                  const isActive = i === activeIndex;
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        onClick={(e) => {
                          e.preventDefault();
                          goTo(item.id);
                        }}
                        data-active={isActive}
                        aria-current={isActive ? "location" : undefined}
                        className={`flex items-center gap-3 px-2.5 py-[7px] rounded-lg transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-gray-400 dark:focus-visible:outline-white/40 ${
                          isActive ? "bg-gray-100 dark:bg-white/[0.07]" : "hover:bg-gray-50 dark:hover:bg-white/[0.04]"
                        }`}
                      >
                        <span className="flex flex-none w-9" aria-hidden="true">
                          <span
                            className={`block h-0.5 rounded-full ${dashColor(i)}`}
                            style={{ width: item.dash, marginLeft: item.depth * 6 }}
                          />
                        </span>
                        <span className={`text-[13px] leading-[18px] ${textColor(i)}`}>{item.text}</span>
                      </a>
                    </li>
                  );
                })}
              </ul>
              <p className="flex-none mt-2 px-2.5 pt-2.5 border-t border-gray-100 dark:border-white/10 font-mono text-[10.5px] tracking-[0.08em] text-gray-500 dark:text-white/50">
                {minutesLeft} min left
              </p>
            </div>
          </div>
        )}
      </nav>
    );
  }

  return (
    <>
      <div
        className={`fixed inset-x-0 bottom-6 z-40 flex justify-center px-6 transition-all duration-300 ${
          inArticle && !open ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3 pointer-events-none"
        }`}
      >
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-expanded={open}
          aria-controls="toc-panel"
          aria-label={`Contents: ${label}${section ? `, section ${Number(section.number)} of ${sectionCount}` : ""}`}
          tabIndex={inArticle && !open ? 0 : -1}
          className="flex items-center gap-2.5 h-12 max-w-full pl-3 pr-4 rounded-full border border-gray-200 bg-white/95 shadow-lg shadow-black/10 dark:border-white/15 dark:bg-[#0f0f0f]/95 dark:shadow-black/70 backdrop-blur-sm"
        >
          <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" className="flex-none">
            <circle cx="11" cy="11" r="8" fill="none" strokeWidth="2" className="stroke-gray-200 dark:stroke-white/15" />
            <circle
              cx="11"
              cy="11"
              r="8"
              fill="none"
              strokeWidth="2"
              strokeLinecap="round"
              strokeDasharray={RING}
              strokeDashoffset={RING * (1 - progress)}
              transform="rotate(-90 11 11)"
              className="stroke-black dark:stroke-white"
            />
          </svg>
          {section && (
            <span className="flex-none font-mono text-[11px] text-gray-500 dark:text-white/50">
              {section.number}/{String(sectionCount).padStart(2, "0")}
            </span>
          )}
          <span className="text-sm text-black dark:text-white truncate">{label}</span>
          <ChevronUp size={14} aria-hidden="true" className="flex-none text-gray-500 dark:text-white/50" />
        </button>
      </div>

      {open && (
        <>
          <div
            className="fixed inset-0 z-50 bg-white/70 dark:bg-black/70 backdrop-blur-[2px] animate-in fade-in duration-200"
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div
            id="toc-panel"
            ref={panelRef}
            role="dialog"
            aria-label="Contents"
            className="fixed z-50 inset-x-0 bottom-0 max-h-[75vh] flex flex-col px-3 pt-2.5 pb-[max(1.75rem,env(safe-area-inset-bottom))] rounded-t-[22px] border-t border-gray-200 bg-white dark:border-[#222] dark:bg-[#0b0b0b] animate-in slide-in-from-bottom-6 fade-in duration-200
              sm:mx-auto sm:bottom-6 sm:max-w-md sm:pb-3 sm:rounded-[22px] sm:border"
          >
            <div className="mx-auto mb-3.5 h-1 w-9 flex-none rounded-full bg-gray-200 dark:bg-white/20" />

            <div className="flex flex-none items-baseline justify-between gap-4 px-3 pb-3">
              <p className="font-mono text-[10.5px] tracking-[0.16em] uppercase text-gray-500 dark:text-white/50">
                On this page
              </p>
              <p className="flex-none font-mono text-[10.5px] tracking-[0.12em] uppercase text-gray-500 dark:text-white/50">
                {minutesLeft} min left
              </p>
            </div>

            <div className="flex-none mx-3 mb-2.5 h-0.5 rounded-full bg-gray-100 dark:bg-white/10">
              <div className="h-full rounded-full bg-black dark:bg-white" style={{ width: `${progress * 100}%` }} />
            </div>

            <nav aria-label="Sections" className="min-h-0 overflow-y-auto custom-scrollbar">
              <ul className="flex flex-col gap-y-0.5">
                {items.map((item, i) => {
                  const isActive = i === activeIndex;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => goTo(item.id)}
                        data-active={isActive}
                        aria-current={isActive ? "location" : undefined}
                        className={`grid grid-cols-[2rem_1fr_auto] items-baseline gap-1 w-full min-h-12 px-3 py-3 rounded-lg text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-gray-400 dark:focus-visible:outline-white/40 ${
                          isActive ? "bg-gray-100 dark:bg-white/[0.07]" : "hover:bg-gray-50 dark:hover:bg-white/[0.04]"
                        }`}
                      >
                        <span
                          className={`font-mono text-[11px] ${
                            isActive ? "text-black dark:text-white" : "text-gray-500 dark:text-white/45"
                          }`}
                        >
                          {item.isTop ? item.number : ""}
                        </span>
                        <span className={`leading-5 ${item.depth ? "pl-3 text-sm" : "text-[15px]"} ${textColor(i)}`}>
                          {item.text}
                        </span>
                        <span className="font-mono text-[10.5px] text-gray-500 dark:text-white/45">
                          {item.isTop ? `${item.minutes} min` : ""}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </nav>
          </div>
        </>
      )}
    </>
  );
}
