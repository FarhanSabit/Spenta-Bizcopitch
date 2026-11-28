import React, { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUp, Compass, ListFilter } from 'lucide-react';

export interface ScrollSpySectionItem {
  id: string;
  num: string;
  label: string;
  meta?: string;
  badgeText?: string;
}

interface ScrollSpySidebarProps {
  title: string;
  subtitle?: string;
  sections: readonly ScrollSpySectionItem[];
  activeSectionId?: string;
  onSelectSection?: (sectionId: string) => void;
  footerSlot?: React.ReactNode;
  testIdPrefix?: string;
}

/**
 * Sticky Scroll Spy navigation sidebar for dense executive views (Investor Briefing & Financials).
 * Tracks the currently visible content section via IntersectionObserver + viewport scroll fallback,
 * enters with a smooth framer-motion slide-in transition, and provides instant quick-jump links.
 */
export function ScrollSpySidebar({
  title,
  subtitle,
  sections,
  activeSectionId: controlledActiveId,
  onSelectSection,
  footerSlot,
  testIdPrefix = 'scroll-spy',
}: ScrollSpySidebarProps) {
  const prefersReducedMotion = useReducedMotion();
  const [internalActiveId, setInternalActiveId] = useState<string>(
    controlledActiveId || sections[0]?.id || '',
  );

  const activeId = controlledActiveId ?? internalActiveId;

  useEffect(() => {
    if (controlledActiveId) {
      setInternalActiveId(controlledActiveId);
    }
  }, [controlledActiveId]);

  useEffect(() => {
    if (sections.length === 0) return;
    if (!sections.some((s) => s.id === activeId)) {
      setInternalActiveId(sections[0].id);
    }
  }, [sections, activeId]);

  useEffect(() => {
    if (typeof window === 'undefined' || sections.length === 0) return;

    const updateActiveFromScroll = () => {
      const triggerLine = 180;
      let bestId = sections[0]?.id ?? '';
      let bestDistance = Number.POSITIVE_INFINITY;

      for (const sec of sections) {
        const el = document.getElementById(sec.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= triggerLine && rect.bottom > 100) {
          bestId = sec.id;
          bestDistance = 0;
          break;
        }
        const dist = Math.abs(rect.top - triggerLine);
        if (dist < bestDistance) {
          bestDistance = dist;
          bestId = sec.id;
        }
      }

      if (bestId) {
        setInternalActiveId((prev) => (prev === bestId ? prev : bestId));
      }
    };

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          const intersecting = entries
            .filter((entry) => entry.isIntersecting)
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);

          if (intersecting.length > 0 && intersecting[0].target.id) {
            const nextId = intersecting[0].target.id;
            setInternalActiveId(nextId);
          } else {
            updateActiveFromScroll();
          }
        },
        {
          rootMargin: '-110px 0px -58% 0px',
          threshold: [0.05, 0.25, 0.5],
        },
      );

      sections.forEach((sec) => {
        const el = document.getElementById(sec.id);
        if (el) observer?.observe(el);
      });
    }

    window.addEventListener('scroll', updateActiveFromScroll, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener('scroll', updateActiveFromScroll);
    };
  }, [sections]);

  const handleJump = useCallback(
    (sectionId: string) => {
      setInternalActiveId(sectionId);
      if (onSelectSection) {
        onSelectSection(sectionId);
        return;
      }
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    },
    [onSelectSection],
  );

  const activeIndex = Math.max(
    0,
    sections.findIndex((s) => s.id === activeId),
  );
  const progressPct =
    sections.length > 1
      ? Math.round(((activeIndex + 1) / sections.length) * 100)
      : 100;

  return (
    <motion.aside
      aria-label={`${title} section navigation`}
      data-testid={`${testIdPrefix}-sidebar`}
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -24 }}
      animate={{ opacity: 1, x: 0 }}
      transition={
        prefersReducedMotion
          ? { duration: 0.15 }
          : { duration: 0.38, ease: [0.22, 1, 0.36, 1] }
      }
      className="w-full lg:w-64 xl:w-68 shrink-0 no-print"
    >
      {/* Mobile / Tablet Quick-Jump Strip */}
      <motion.div
        initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={
          prefersReducedMotion
            ? { duration: 0.15 }
            : { duration: 0.3, ease: [0.22, 1, 0.36, 1] }
        }
        className="lg:hidden mb-4 rounded-xl border border-[#E4DFD6] dark:border-[#232B4A] bg-white dark:bg-[#141A32] p-3 space-y-2"
      >
        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#16213A] dark:text-[#E7EBF5]">
            <ListFilter className="w-3.5 h-3.5 text-[#1F3863] dark:text-[#8FA6E8]" strokeWidth={1.75} />
            <span>{title}</span>
          </span>
          <span className="font-mono text-[11px] tabular-nums text-[#5F6576] dark:text-[#8E96B0]">
            {activeIndex + 1}/{sections.length} · {progressPct}%
          </span>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {sections.map((sec) => {
            const isActive = sec.id === activeId;
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => handleJump(sec.id)}
                aria-current={isActive ? 'location' : undefined}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#1F3863] text-white dark:bg-[#8FA6E8] dark:text-[#0B1020] font-semibold'
                    : 'bg-[#FAF8F4] dark:bg-[#0F1529] text-[#5F6576] dark:text-[#8E96B0] border border-[#E4DFD6] dark:border-[#232B4A] hover:text-[#16213A] dark:hover:text-[#E7EBF5]'
                }`}
              >
                <span className="font-mono tabular-nums mr-1 opacity-75">{sec.num}</span>
                <span>{sec.label}</span>
              </button>
            );
          })}
        </div>
      </motion.div>

      {/* Desktop Sticky Scroll Spy Rail */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, x: -14 }}
        animate={{ opacity: 1, x: 0 }}
        transition={
          prefersReducedMotion
            ? { duration: 0 }
            : { duration: 0.42, delay: 0.04, ease: [0.22, 1, 0.36, 1] }
        }
        className="hidden lg:block sticky top-20 rounded-2xl border border-[#E4DFD6] dark:border-[#232B4A] bg-white dark:bg-[#141A32] p-4 space-y-3.5"
      >
        <div className="space-y-1.5 pb-3 border-b border-[#E4DFD6] dark:border-[#232B4A]">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16213A] dark:text-[#E7EBF5]">
              <Compass className="w-3.5 h-3.5 text-[#1F3863] dark:text-[#8FA6E8]" strokeWidth={1.75} />
              <span>{title}</span>
            </span>
            <span
              data-testid={`${testIdPrefix}-progress`}
              className="text-[11px] font-mono tabular-nums text-[#1C6E46] dark:text-[#6FCB9F] font-semibold"
            >
              {activeIndex + 1}/{sections.length} · {progressPct}%
            </span>
          </div>
          {subtitle && (
            <p className="text-[11px] text-[#5F6576] dark:text-[#8E96B0] leading-snug">
              {subtitle}
            </p>
          )}
          <div
            aria-hidden="true"
            className="h-1.5 w-full rounded-full bg-[#F2EFE9] dark:bg-[#0F1529] overflow-hidden"
          >
            <motion.div
              initial={false}
              animate={{ scaleX: Math.max(0.08, progressPct / 100) }}
              transition={
                prefersReducedMotion
                  ? { duration: 0 }
                  : { duration: 0.24, ease: [0.22, 1, 0.36, 1] }
              }
              className="h-full bg-[#1C6E46] dark:bg-[#6FCB9F] origin-left"
            />
          </div>
        </div>

        <nav aria-label={`${title} quick-jump links`} className="space-y-1">
          {sections.map((sec, idx) => {
            const isActive = sec.id === activeId;
            const isPassed = idx < activeIndex;
            return (
              <motion.button
                key={sec.id}
                type="button"
                initial={prefersReducedMotion ? false : { opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : {
                        duration: 0.26,
                        delay: Math.min(idx * 0.03, 0.24),
                        ease: [0.22, 1, 0.36, 1],
                      }
                }
                onClick={() => handleJump(sec.id)}
                aria-current={isActive ? 'location' : undefined}
                data-testid={`${testIdPrefix}-link-${sec.id}`}
                data-active={isActive ? 'true' : 'false'}
                className={`relative group w-full text-left px-2.5 py-2 rounded-xl border transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                  isActive
                    ? 'bg-[#1F3863] text-white border-[#1F3863] dark:bg-[#1E294D] dark:text-[#E7EBF5] dark:border-[#8FA6E8]'
                    : 'bg-transparent border-transparent text-[#4A5568] dark:text-[#9CA5C2] hover:bg-[#FAF8F4] dark:hover:bg-[#0F1529] hover:text-[#16213A] dark:hover:text-[#E7EBF5] hover:border-[#E4DFD6] dark:hover:border-[#232B4A]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId={`${testIdPrefix}-active-rail`}
                    aria-hidden="true"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 420, damping: 34 }
                    }
                    className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-r-full bg-[#A7E6C6] dark:bg-[#6FCB9F]"
                  />
                )}
                <div className="flex items-start gap-2 min-w-0 pl-0.5">
                  <span
                    className={`font-mono text-[11px] tabular-nums shrink-0 mt-0.5 ${
                      isActive
                        ? 'text-[#A7E6C6] dark:text-[#6FCB9F] font-bold'
                        : isPassed
                          ? 'text-[#1C6E46] dark:text-[#6FCB9F]'
                          : 'text-[#7D8599] dark:text-[#6B7394]'
                    }`}
                  >
                    {sec.num}
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`text-xs truncate ${
                        isActive ? 'font-semibold' : 'font-medium'
                      }`}
                    >
                      {sec.label}
                    </div>
                    {sec.meta && (
                      <div
                        className={`text-[10px] font-mono truncate mt-0.5 ${
                          isActive
                            ? 'text-white/80 dark:text-[#C8D0E4]'
                            : 'text-[#7D8599] dark:text-[#6B7394]'
                        }`}
                      >
                        {sec.meta}
                      </div>
                    )}
                  </div>
                </div>

                {sec.badgeText && (
                  <span
                    className={`font-mono text-[10px] tabular-nums shrink-0 mt-0.5 ${
                      isActive
                        ? 'text-[#A7E6C6] dark:text-[#6FCB9F] font-semibold'
                        : 'text-[#1C6E46] dark:text-[#6FCB9F]'
                    }`}
                  >
                    {sec.badgeText}
                  </span>
                )}
              </motion.button>
            );
          })}
        </nav>

        <div className="pt-2.5 border-t border-[#E4DFD6] dark:border-[#232B4A] flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5F6576] dark:text-[#8E96B0] hover:text-[#16213A] dark:hover:text-[#E7EBF5] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowUp className="w-3 h-3" strokeWidth={1.75} />
            <span>Back to Top</span>
          </button>
          {footerSlot}
        </div>
      </motion.div>
    </motion.aside>
  );
}
