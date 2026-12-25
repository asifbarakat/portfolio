import { useEffect, useState } from "react";
import { AnimatePresence, motion, useMotionValueEvent, useReducedMotion, useScroll } from "framer-motion";
import { FiArrowUp, FiCommand } from "react-icons/fi";
import { playSfx } from "../utils/sfx";

const CHAPTERS = [
  { id: "top", num: "00", label: "Hero" },
  { id: "about", num: "01", label: "About" },
  { id: "skills", num: "02", label: "Toolchain" },
  { id: "research", num: "03", label: "Systems" },
  { id: "projects", num: "04", label: "Work" },
  { id: "contact", num: "05", label: "Contact" },
];

/* Desktop right-edge chapter telemetry rail + mobile scroll-past-hero quick-action pill */
export default function SectionRail({ onOpenPalette, xrayOn = false }) {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const [activeId, setActiveId] = useState("top");
  const [pct, setPct] = useState(0);
  const [showMobileFab, setShowMobileFab] = useState(false);

  // Update integer scroll % only when value changes (zero idle re-renders)
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const nextPct = Math.min(100, Math.max(0, Math.round(latest * 100)));
    setPct((prev) => (prev === nextPct ? prev : nextPct));
    const shouldShow = latest > 0.1;
    setShowMobileFab((prev) => (prev === shouldShow ? prev : shouldShow));
  });

  // Track active section cleanly via IntersectionObserver (zero scroll-event layout reads)
  useEffect(() => {
    const els = CHAPTERS.map((c) => document.getElementById(c.id)).filter(Boolean);
    if (!els.length) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id);
        }
      },
      { rootMargin: "-32% 0px -48% 0px", threshold: [0, 0.25, 0.5, 0.75] }
    );

    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const jumpTo = (id) => {
    playSfx("dock");
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
  };

  return (
    <>
      {/* Desktop right-edge chapter telemetry spine (xl+ where outer gutter has ample room) */}
      <nav
        aria-label="Section telemetry navigation"
        className="fixed top-1/2 right-4 z-30 hidden -translate-y-1/2 flex-col items-center gap-1 border border-line bg-panel/90 px-1.5 py-2.5 backdrop-blur-sm chamfer-sm xl:flex"
      >
        <span className="mb-1 font-mono text-[9.5px] font-bold tabular-nums tracking-wider text-acid">
          {String(pct).padStart(2, "0")}%
        </span>

        <div className="flex flex-col items-center gap-1 border-y border-line/80 py-2">
          {CHAPTERS.map((ch) => {
            const active = activeId === ch.id;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => jumpTo(ch.id)}
                aria-label={`Jump to ${ch.num} ${ch.label}`}
                aria-current={active ? "location" : undefined}
                className="group relative flex h-7 w-7 cursor-pointer items-center justify-center font-mono text-[10px] transition-colors"
              >
                {active && (
                  <motion.span
                    layoutId={reduce ? undefined : "rail-active-bg"}
                    transition={{ type: "spring", stiffness: 320, damping: 28 }}
                    className="absolute inset-0 bg-acid chamfer-sm"
                  />
                )}
                <span
                  className={`relative z-10 font-bold transition-colors ${
                    active ? "text-ink" : "text-mute group-hover:text-acid"
                  }`}
                >
                  {ch.num}
                </span>

                {/* Crisp slide-out chapter tooltip to the left on hover */}
                <span className="pointer-events-none absolute right-full mr-2.5 translate-x-1 whitespace-nowrap border border-line bg-ink/95 px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-bone opacity-0 shadow-lg transition-all duration-150 group-hover:translate-x-0 group-hover:opacity-100 chamfer-sm">
                  <span className="text-acid">{ch.num}</span> // {ch.label}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onOpenPalette}
          aria-label="Open QA Command Palette"
          title="QA Command Palette (Ctrl+K)"
          className="mt-1 grid h-7 w-7 cursor-pointer place-items-center border border-line bg-ink text-mute transition-colors hover:border-acid hover:text-acid chamfer-sm"
        >
          <FiCommand size={11} aria-hidden="true" />
        </button>
      </nav>

      {/* Compact mobile/tablet quick-action pill (appears only after scrolling past Hero) */}
      <AnimatePresence>
        {showMobileFab && !xrayOn && (
          <motion.div
            initial={reduce ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.94 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="fixed right-4 bottom-4 z-30 flex items-center gap-1 border border-line bg-panel/95 p-1 shadow-[0_10px_30px_rgba(0,0,0,0.75)] backdrop-blur-sm chamfer-sm xl:hidden"
          >
            <button
              type="button"
              onClick={onOpenPalette}
              aria-label="Open QA Command Palette"
              className="inline-flex h-8 cursor-pointer items-center gap-1 border border-line bg-ink px-2 font-mono text-[10px] uppercase tracking-wider text-bone active:scale-95 hover:border-acid hover:text-acid"
            >
              <FiCommand size={11} aria-hidden="true" />
              <span>QA</span>
            </button>
            <button
              type="button"
              onClick={() => jumpTo("top")}
              aria-label="Back to top"
              className="grid h-8 w-8 cursor-pointer place-items-center bg-acid text-ink active:scale-95"
            >
              <FiArrowUp size={13} aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
