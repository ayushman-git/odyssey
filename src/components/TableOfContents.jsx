"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cormorant } from "@/lib/fonts/cormorant";
import { WORDS_PER_MINUTE } from "@/utils/readingTime";

// Ring circumference for r = 8
const RING = 2 * Math.PI * 8;

// Desktop: the navbar shows the current section and opens the contents as a
// panel below it. Phones: a pill at the bottom opens the contents as a sheet.
export default function TableOfContents({ headings, title, readingTime }) {
  const [activeIndex, setActiveIndex] = useState(-1);
  const [progress, setProgress] = useState(0);
  const [inArticle, setInArticle] = useState(false);
  const [open, setOpen] = useState(false);
  const [slot, setSlot] = useState(null);
  const [navBottom, setNavBottom] = useState(64);
  const panelRef = useRef(null);
  const openedAtRef = useRef(null);

  // Number the top-level sections; deeper headings sit under them unnumbered
  const items = useMemo(() => {
    if (!headings?.length) return [];
    const topLevel = Math.min(...headings.map((h) => h.level));
    let number = 0;
    return headings.map((heading, i) => {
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
        minutes: Math.max(1, Math.round(words / WORDS_PER_MINUTE)),
      };
    });
  }, [headings]);

  // Track the current section, reading progress and whether the body is on screen
  useEffect(() => {
    if (!items.length) return;
    const navSlot = document.getElementById("navbar-slot");
    setSlot(navSlot);
    const article = document.getElementById("article-content");
    const elements = items.map(({ id }) => document.getElementById(id));
    let frame = 0;

    const update = () => {
      frame = 0;
      const offset = navSlot ? navSlot.getBoundingClientRect().bottom : 64;
      setNavBottom(Math.round(offset));

      // A heading becomes current once it rises into the top quarter of the screen
      const line = offset + Math.min(window.innerHeight * 0.25, 200);
      let index = -1;
      elements.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= line) index = i;
      });

      if (article) {
        const rect = article.getBoundingClientRect();
        const readable = rect.height - (window.innerHeight - offset);
        const value = readable > 0 ? (offset - rect.top) / readable : 1;
        setProgress(Math.round(Math.min(Math.max(value, 0), 1) * 200) / 200);
        setInArticle(rect.top <= offset && rect.bottom > offset + 160);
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

  // Scrolling the page closes the contents; opening them focuses the current section
  useEffect(() => {
    openedAtRef.current = open ? window.scrollY : null;
    if (open) {
      const target =
        panelRef.current?.querySelector('[data-active="true"]') ||
        panelRef.current?.querySelector("button");
      target?.focus({ preventScroll: true });
    }
  }, [open]);

  if (!items.length) return null;

  const goTo = (id) => {
    const el = document.getElementById(id);
    if (!el) return;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const y = el.getBoundingClientRect().top + window.scrollY - navBottom - 16;
    setOpen(false);
    window.scrollTo({ top: y, behavior: reduceMotion ? "auto" : "smooth" });
    history.replaceState(null, "", `#${id}`);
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

  // On desktop the list runs in two columns, broken at the section start nearest
  // the middle so a section's subheadings stay with it
  const middle = items.length / 2;
  const boundary = items.reduce(
    (best, item, i) =>
      item.isTop && i > 0 && (best < 0 || Math.abs(i - middle) < Math.abs(best - middle)) ? i : best,
    -1
  );
  const split = boundary > 0 ? boundary : Math.ceil(middle);
  const columns = [
    { start: 0, items: items.slice(0, split) },
    { start: split, items: items.slice(split) },
  ];
  const visible = inArticle || open;

  const desktopTrigger = (
    <button
      type="button"
      onClick={() => setOpen((value) => !value)}
      aria-expanded={open}
      aria-controls="toc-panel"
      aria-hidden={!visible}
      tabIndex={visible ? 0 : -1}
      className={`hidden lg:flex items-center gap-3 max-w-[min(36rem,calc(100vw-22rem))] px-4 py-1.5 rounded-full border transition-all duration-300 ${
        open
          ? "border-gray-300 bg-gray-100 dark:border-white/25 dark:bg-white/[0.08]"
          : "border-gray-200 bg-white/70 hover:border-gray-400 dark:border-white/15 dark:bg-black/60 dark:hover:border-white/35"
      } ${visible ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 -translate-y-1 pointer-events-none"}`}
    >
      {section && (
        <span className="flex-none font-mono text-[11px] text-gray-500 dark:text-white/50">
          § {section.number}
        </span>
      )}
      <span
        className={`${cormorant.className} italic text-[19px] leading-6 text-black dark:text-white truncate`}
      >
        {label}
      </span>
      <ChevronDown
        size={14}
        aria-hidden="true"
        className={`flex-none text-gray-500 dark:text-white/50 transition-transform duration-300 ${open ? "rotate-180" : ""}`}
      />
    </button>
  );

  return (
    <>
      {slot && createPortal(desktopTrigger, slot)}

      {/* Phone trigger */}
      <div
        className={`lg:hidden fixed inset-x-0 bottom-6 z-40 flex justify-center px-6 transition-all duration-300 ${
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
            className="fixed inset-0 z-50 lg:z-30 bg-white/70 dark:bg-black/70 backdrop-blur-[2px] animate-in fade-in duration-200 lg:top-[var(--toc-top)]"
            style={{ "--toc-top": `${navBottom}px` }}
            onClick={() => setOpen(false)}
            aria-hidden="true"
          />
          <div
            id="toc-panel"
            ref={panelRef}
            role="dialog"
            aria-label="Contents"
            style={{ "--toc-top": `${navBottom + 12}px` }}
            className="fixed z-50 inset-x-0 bottom-0 max-h-[75vh] flex flex-col px-3 pt-2.5 pb-[max(1.75rem,env(safe-area-inset-bottom))] rounded-t-[22px] border-t border-gray-200 bg-white dark:border-[#222] dark:bg-[#0b0b0b] animate-in slide-in-from-bottom-6 fade-in duration-200
              lg:bottom-auto lg:mx-auto lg:top-[var(--toc-top)] lg:w-[min(40rem,calc(100vw-2rem))] lg:max-h-[calc(100vh-var(--toc-top)-1.5rem)] lg:px-6 lg:pt-7 lg:pb-4 lg:rounded-2xl lg:border lg:shadow-2xl lg:shadow-black/20 dark:lg:shadow-black/80 lg:slide-in-from-top-2"
          >
            <div className="lg:hidden mx-auto mb-3.5 h-1 w-9 flex-none rounded-full bg-gray-200 dark:bg-white/20" />

            <div className="flex flex-none items-baseline justify-between gap-4 px-3 pb-3 lg:pb-4 lg:border-b lg:border-gray-100 dark:lg:border-white/10">
              <p className={`${cormorant.className} hidden lg:block text-[26px] font-light leading-tight text-black dark:text-white`}>
                {title}
              </p>
              <p className="lg:hidden font-mono text-[10.5px] tracking-[0.16em] uppercase text-gray-500 dark:text-white/50">
                On this page
              </p>
              <p className="flex-none font-mono text-[10.5px] tracking-[0.12em] uppercase text-gray-500 dark:text-white/50">
                <span className="hidden lg:inline">{totalMinutes} min · {sectionCount} sections · </span>
                {minutesLeft} min left
              </p>
            </div>

            <div className="lg:hidden flex-none mx-3 mb-2.5 h-0.5 rounded-full bg-gray-100 dark:bg-white/10">
              <div className="h-full rounded-full bg-black dark:bg-white" style={{ width: `${progress * 100}%` }} />
            </div>

            <nav aria-label="Sections" className="min-h-0 overflow-y-auto custom-scrollbar">
              <div className="flex flex-col gap-y-0.5 lg:grid lg:grid-cols-2 lg:gap-x-3 lg:pt-3.5">
                {columns.map((column) => (
                  <ul key={column.start} className="flex flex-col gap-y-0.5">
                    {column.items.map((item, j) => {
                      const i = column.start + j;
                      const isActive = i === activeIndex;
                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => goTo(item.id)}
                            data-active={isActive}
                            aria-current={isActive ? "location" : undefined}
                            className={`grid grid-cols-[2rem_1fr_auto] items-baseline gap-1 w-full min-h-12 lg:min-h-0 px-3 py-3 lg:py-2.5 rounded-lg text-left transition-colors focus-visible:outline focus-visible:outline-1 focus-visible:outline-gray-400 dark:focus-visible:outline-white/40 ${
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
                            <span
                              className={`leading-5 ${item.depth ? "pl-3 text-sm lg:text-[13px]" : "text-[15px] lg:text-sm"} ${
                                isActive
                                  ? "text-black dark:text-white"
                                  : i < activeIndex
                                    ? "font-light text-gray-500 dark:text-white/50"
                                    : "font-light text-gray-800 dark:text-white/80"
                              }`}
                            >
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
                ))}
              </div>
            </nav>

            <div className="hidden lg:flex flex-none items-center gap-2 mt-3.5 px-3 pt-3 border-t border-gray-100 dark:border-white/10 font-mono text-[10.5px] text-gray-500 dark:text-white/50">
              <kbd className="bg-transparent px-1.5 py-0.5 rounded border border-gray-200 dark:border-white/20 font-mono text-gray-700 dark:text-white/80">T</kbd>
              <span>toggle contents</span>
              <kbd className="ml-3 bg-transparent px-1.5 py-0.5 rounded border border-gray-200 dark:border-white/20 font-mono text-gray-700 dark:text-white/80">Esc</kbd>
              <span>close</span>
            </div>
          </div>
        </>
      )}
    </>
  );
}
