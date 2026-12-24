import { useEffect, useRef } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FiArrowUpRight, FiCommand, FiVolume2, FiVolumeX } from "react-icons/fi";
import { navLinks } from "../data/portfolio";
import { playSfx, useSfx } from "../utils/sfx";
import { getBgmAnalyser, useBgm } from "../utils/bgm";

function EqBars({ active, waiting, reduce }) {
  const barRefs = useRef([]);

  useEffect(() => {
    if (!active || waiting || reduce) {
      barRefs.current.forEach((el, i) => {
        if (el) {
          const scale = active ? (waiting ? 0.34 : (6 + ((i * 3) % 5)) / 12) : 0.25;
          el.style.transform = `scaleY(${scale.toFixed(3)})`;
        }
      });
      return;
    }

    let rafId = 0;
    let lastSample = 0;
    const bins = new Uint8Array(16);
    const binMap = [1, 3, 6];

    const tick = (now) => {
      if (document.hidden) {
        rafId = 0;
        return;
      }
      // ~22fps GPU scaleY updates avoid fixed-header layout thrash every frame
      if (now - lastSample >= 45) {
        lastSample = now;
        const an = getBgmAnalyser();
        if (an) {
          an.getByteFrequencyData(bins);
          for (let i = 0; i < 3; i++) {
            const el = barRefs.current[i];
            if (el) {
              const v = bins[binMap[i]] || 0;
              const scale = (3 + (v / 255) * 9) / 12;
              el.style.transform = `scaleY(${scale.toFixed(3)})`;
            }
          }
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      if (!document.hidden && !rafId) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [active, waiting, reduce]);

  return (
    <span aria-hidden="true" className="flex h-3 items-end gap-[2px]">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          ref={(el) => {
            barRefs.current[i] = el;
          }}
          className={`h-3 w-[2px] origin-bottom will-change-transform transition-[background-color] ${
            active ? (waiting ? "bg-acid/70 animate-pulse" : "bg-acid") : "bg-ash"
          }`}
          style={{ transform: `scaleY(${active ? (waiting ? 0.34 : 0.58) : 0.25})` }}
        />
      ))}
    </span>
  );
}

/* Minimal Gen-5 inspired top status strip; full nav lives in the floating Dock */
export default function Navbar({ onOpenPalette }) {
  const reduce = useReducedMotion();
  const [sfxOn, toggleSfx] = useSfx();
  const [bgmOn, toggleBgm, bgmWaiting] = useBgm();

  return (
    <motion.header
      initial={{ y: -24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className="fixed inset-x-0 top-0 z-40 border-b border-line/80 bg-ink/92 backdrop-blur-sm"
    >
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-2 px-4 sm:px-6">
        <a href="#top" aria-label="Home" className="flex min-w-0 items-center gap-2 font-mono text-xs font-bold tracking-wider text-bone sm:gap-3">
          <span className="grid h-7 w-7 shrink-0 place-items-center bg-acid text-[11px] font-black text-ink chamfer-sm">
            AB
          </span>
          <span className="truncate uppercase">asif.barakat</span>
          <span className="hidden text-ash xl:inline">// SQA_SDET</span>
        </a>

        <nav aria-label="Primary" className="hidden items-center gap-5 font-mono text-[11px] uppercase tracking-wider text-mute lg:flex">
          {navLinks.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={() => playSfx("dock")}
              className="transition-colors hover:text-acid"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            data-bgm-toggle="true"
            onClick={toggleBgm}
            aria-pressed={bgmOn && !bgmWaiting}
            aria-label={
              !bgmOn
                ? "Play procedural futuristic soundtrack"
                : bgmWaiting
                  ? "Start procedural synth soundtrack (armed for first interaction)"
                  : "Stop procedural synth soundtrack"
            }
            title={
              !bgmOn
                ? "BGM off — click to play synth"
                : bgmWaiting
                  ? "BGM armed — click anywhere or tap BGM to start audio"
                  : "BGM playing — click to mute"
            }
            className={`inline-flex h-8 cursor-pointer items-center gap-1.5 border px-2 font-mono text-[10px] uppercase tracking-wider transition-colors active:scale-95 chamfer-sm sm:px-2.5 sm:text-[10.5px] ${
              bgmOn
                ? bgmWaiting
                  ? "border-line bg-panel text-chalk hover:border-acid hover:text-acid"
                  : "border-acid bg-panel text-acid"
                : "border-line bg-panel text-mute hover:border-ash hover:text-chalk"
            }`}
          >
            <EqBars active={bgmOn} waiting={bgmWaiting} reduce={Boolean(reduce)} />
            <span>BGM</span>
            {bgmOn && bgmWaiting && (
              <span className="hidden text-[9px] text-acid sm:inline">· CLICK</span>
            )}
          </button>
          <button
            type="button"
            onClick={toggleSfx}
            aria-pressed={sfxOn}
            aria-label={sfxOn ? "Mute procedural interface sound effects" : "Enable procedural interface sound effects"}
            className={`inline-flex h-8 cursor-pointer items-center gap-1 border px-2 font-mono text-[10px] uppercase tracking-wider transition-colors active:scale-95 chamfer-sm sm:gap-1.5 sm:px-2.5 sm:text-[10.5px] ${
              sfxOn
                ? "border-acid bg-panel text-acid"
                : "border-line bg-panel text-mute hover:border-ash hover:text-chalk"
            }`}
          >
            {sfxOn ? <FiVolume2 size={13} aria-hidden="true" /> : <FiVolumeX size={13} aria-hidden="true" />}
            <span>SFX</span>
          </button>
          <button
            type="button"
            onClick={onOpenPalette}
            aria-label="Open QA command palette and live self-test"
            title="QA Command Palette & Live Self-Test (Ctrl+K or /)"
            className="hidden h-8 cursor-pointer items-center gap-1 border border-line bg-panel px-2 font-mono text-[10.5px] uppercase tracking-wider text-mute transition-colors active:scale-95 hover:border-acid hover:text-acid chamfer-sm md:inline-flex"
          >
            <FiCommand size={12} aria-hidden="true" />
            <span>K</span>
          </button>
          <span className="hidden items-center gap-2 border border-line bg-panel px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-mute xl:inline-flex chamfer-sm">
            <span className="h-1.5 w-1.5 animate-pulse bg-acid" />
            SQA @ AppifyLab
          </span>
          <a
            href="#contact"
            className="inline-flex h-8 items-center gap-1 bg-chalk px-2.5 font-mono text-[10.5px] font-bold uppercase tracking-wider text-ink transition-colors hover:bg-acid chamfer-sm sm:gap-1.5 sm:px-3.5 sm:text-[11px]"
          >
            Ping <FiArrowUpRight aria-hidden="true" size={13} />
          </a>
        </div>
      </div>
    </motion.header>
  );
}
