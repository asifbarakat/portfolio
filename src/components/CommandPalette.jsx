import { useEffect, useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  FiCheck,
  FiCommand,
  FiCopy,
  FiCrosshair,
  FiExternalLink,
  FiNavigation,
  FiPlay,
  FiTerminal,
  FiVolume2,
  FiX,
} from "react-icons/fi";
import { navLinks, profile } from "../data/portfolio";
import { toggleBgm, useBgm } from "../utils/bgm";
import { playSfx, toggleSfx, useSfx } from "../utils/sfx";

function measureFrameBudget() {
  return new Promise((resolve) => {
    const deltas = [];
    let prev = performance.now();
    const sample = (now) => {
      deltas.push(now - prev);
      prev = now;
      if (deltas.length >= 6) {
        const avg = deltas.reduce((a, b) => a + b, 0) / deltas.length;
        const fps = Math.min(144, Math.max(1, Math.round(1000 / Math.max(1, avg))));
        resolve({ avgMs: avg.toFixed(1), fps });
        return;
      }
      requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  });
}

async function runLiveAuditSteps(onStep) {
  const start = performance.now();

  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const emit = async (name, fn) => {
    const t0 = performance.now();
    const res = await fn();
    const elapsed = Math.max(1, Math.round(performance.now() - t0));
    onStep({ name, ok: res.ok, detail: res.detail, ms: elapsed });
    await wait(95);
    return res.ok;
  };

  let passed = 0;

  // 1. Hero H1 presence & visibility
  if (
    await emit("hero.h1.visible", () => {
      const h1 = document.querySelector("h1");
      const r = h1?.getBoundingClientRect();
      const ok = Boolean(h1 && r && r.width > 80 && r.height > 30);
      return { ok, detail: ok ? `${Math.round(r.width)}x${Math.round(r.height)}px` : "missing h1" };
    })
  ) {
    passed++;
  }

  // 2. Horizontal overflow check
  if (
    await emit("layout.zeroHorizontalOverflow", () => {
      const diff = Math.max(0, document.documentElement.scrollWidth - window.innerWidth);
      const ok = diff <= 1;
      return { ok, detail: `${diff}px overflow @ ${window.innerWidth}px` };
    })
  ) {
    passed++;
  }

  // 3. Semantic landmarks & skip link
  if (
    await emit("a11y.landmarksAndSkipLink", () => {
      const main = document.querySelector("main#main");
      const header = document.querySelector("header");
      const footer = document.querySelector("footer");
      const skip = document.querySelector("a.skip-link");
      const ok = Boolean(main && header && footer && skip);
      return { ok, detail: ok ? "header · main · footer · skip-link" : "missing landmark" };
    })
  ) {
    passed++;
  }

  // 4. Schema.org JSON-LD graph integrity
  if (
    await emit("seo.schemaGraphValid", () => {
      try {
        const raw = document.querySelector('script[type="application/ld+json"]')?.textContent || "";
        const parsed = JSON.parse(raw);
        const types = (parsed["@graph"] || []).map((n) => n["@type"]);
        const ok = types.includes("ProfilePage") && types.includes("Person");
        return { ok, detail: types.join(" · ") || "none" };
      } catch {
        return { ok: false, detail: "invalid JSON-LD" };
      }
    })
  ) {
    passed++;
  }

  // 5. Browser navigation timing
  if (
    await emit("perf.domInteractiveTiming", () => {
      const nav = performance.getEntriesByType?.("navigation")?.[0];
      const ms = nav ? Math.round(nav.domInteractive || nav.loadEventEnd || 0) : 0;
      const ok = ms === 0 || ms < 2500;
      return { ok, detail: ms > 0 ? `domInteractive ${ms}ms` : "timing ready" };
    })
  ) {
    passed++;
  }

  // 6. Live GPU rAF frame budget
  if (
    await emit("runtime.rafFrameBudget", async () => {
      const { avgMs, fps } = await measureFrameBudget();
      const ok = fps >= 30;
      return { ok, detail: `${fps}fps (${avgMs}ms/frame)` };
    })
  ) {
    passed++;
  }

  return { passed, total: 6, totalMs: Math.round(performance.now() - start) };
}

export default function CommandPalette({ onClose, xrayOn, onToggleXray, initialAudit = false }) {
  const inputRef = useRef(null);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState(-1);
  const [errorMsg, setErrorMsg] = useState("");
  const [copied, setCopied] = useState(false);
  const [auditRunning, setAuditRunning] = useState(false);
  const [auditSteps, setAuditSteps] = useState([]);
  const [auditSummary, setAuditSummary] = useState(null);
  const [bgmOn] = useBgm();
  const [sfxOn] = useSfx();

  const startAudit = async () => {
    if (auditRunning) return;
    setErrorMsg("");
    playSfx("open");
    setAuditRunning(true);
    setAuditSteps([]);
    setAuditSummary(null);
    const summary = await runLiveAuditSteps((step) => {
      setAuditSteps((prev) => [...prev, step]);
      playSfx("chip");
    });
    setAuditSummary(summary);
    setAuditRunning(false);
    playSfx("unlock");
  };

  const actions = useMemo(
    () => [
      {
        id: "audit",
        cmd: "run qa-audit",
        aliases: ["qa-audit", "audit"],
        group: "QA Tools",
        label: "run qa-audit",
        hint: "Execute 6 live DOM, a11y, SEO & FPS checks on this site",
        badge: "PLAYWRIGHT",
        icon: FiPlay,
        run: () => startAudit(),
      },
      {
        id: "xray",
        cmd: "xray",
        aliases: ["x-ray", "inspector", "toggle xray"],
        group: "QA Tools",
        label: xrayOn ? "Disable Playwright X-Ray Inspector" : "Enable Playwright X-Ray Inspector",
        hint: "Inspect live Playwright locators & element bounds on hover (shortcut: X)",
        badge: xrayOn ? "ON" : "xray",
        icon: FiCrosshair,
        run: () => {
          onToggleXray();
          onClose();
        },
      },
      ...navLinks.map((l, idx) => ({
        id: `nav-${l.id}`,
        cmd: l.id,
        aliases: [l.label.toLowerCase(), `#${l.id}`, `0${idx + 1}`],
        group: "Jump to Section",
        label: `0${idx + 1} // ${l.label}`,
        hint: `Scroll smoothly to #${l.id}`,
        badge: l.id,
        icon: FiNavigation,
        run: () => {
          playSfx("dock");
          onClose();
          requestAnimationFrame(() => {
            document.getElementById(l.id)?.scrollIntoView({ behavior: "smooth" });
          });
        },
      })),
      {
        id: "copy-email",
        cmd: "copy email",
        aliases: ["email", profile.email.toLowerCase()],
        group: "Quick Actions",
        label: copied ? "Email copied to clipboard" : `Copy ${profile.email}`,
        hint: "Fastest way to reach Asif",
        badge: "email",
        icon: copied ? FiCheck : FiCopy,
        run: async () => {
          try {
            await navigator.clipboard.writeText(profile.email);
            playSfx("copy");
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          } catch {
            window.location.href = `mailto:${profile.email}`;
          }
        },
      },
      {
        id: "bgm",
        cmd: "bgm",
        aliases: ["toggle bgm", "music"],
        group: "Quick Actions",
        label: bgmOn ? "Mute procedural synth BGM" : "Play procedural synth BGM",
        hint: "TinyMusic cyber-nocturne synth engine",
        badge: "bgm",
        icon: FiVolume2,
        run: () => {
          toggleBgm();
        },
      },
      {
        id: "sfx",
        cmd: "sfx",
        aliases: ["toggle sfx", "sound"],
        group: "Quick Actions",
        label: sfxOn ? "Mute interface SFX" : "Enable interface SFX",
        hint: "Zero-asset zzfx tactile microchip audio",
        badge: "sfx",
        icon: FiVolume2,
        run: () => {
          toggleSfx();
        },
      },
      {
        id: "github",
        cmd: "github",
        aliases: ["open github"],
        group: "Links",
        label: "Open GitHub (@asifbarakat)",
        hint: "Automation suites & systems research repos",
        badge: "github",
        icon: FiExternalLink,
        run: () => {
          window.open(profile.socials.github, "_blank", "noreferrer");
          onClose();
        },
      },
      {
        id: "linkedin",
        cmd: "linkedin",
        aliases: ["open linkedin"],
        group: "Links",
        label: "Open LinkedIn Profile",
        hint: "SQA Engineer @ AppifyLab",
        badge: "linkedin",
        icon: FiExternalLink,
        run: () => {
          window.open(profile.socials.linkedin, "_blank", "noreferrer");
          onClose();
        },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [xrayOn, bgmOn, sfxOn, copied, auditRunning]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;
    return actions.filter(
      (a) =>
        a.cmd.toLowerCase().includes(q) ||
        a.aliases.some((al) => al.includes(q)) ||
        a.label.toLowerCase().includes(q) ||
        a.hint.toLowerCase().includes(q)
    );
  }, [actions, query]);

  // Reset explicit keyboard selection & error whenever user edits input
  useEffect(() => {
    setSelected(-1);
    setErrorMsg("");
  }, [query]);

  useEffect(() => {
    inputRef.current?.focus();
    if (initialAudit) {
      void startAudit();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setErrorMsg("");
        setSelected((s) => (filtered.length ? (s + 1) % filtered.length : -1));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setErrorMsg("");
        setSelected((s) => (filtered.length ? (s <= 0 ? filtered.length - 1 : s - 1) : -1));
      } else if (e.key === "Tab" && filtered.length > 0) {
        e.preventDefault();
        const target = selected >= 0 && filtered[selected] ? filtered[selected] : filtered[0];
        setQuery(target.cmd);
        setErrorMsg("");
      } else if (e.key === "Enter") {
        e.preventDefault();
        // 1. Explicit arrow-key selection always runs cleanly
        if (selected >= 0 && filtered[selected]) {
          setErrorMsg("");
          filtered[selected].run();
          return;
        }
        // 2. Reject empty input cleanly
        const raw = query.trim();
        const q = raw.toLowerCase();
        if (!q) {
          playSfx("close");
          setErrorMsg("Empty command — type an exact command, use ↑↓ to select, or click an item.");
          return;
        }
        // 3. Only execute typed input on an exact command / alias / label match (never half-typed prefixes)
        const exact = actions.find(
          (a) =>
            a.cmd.toLowerCase() === q ||
            a.label.toLowerCase() === q ||
            a.aliases.includes(q)
        );
        if (exact) {
          setErrorMsg("");
          exact.run();
          return;
        }
        // 4. Reject incomplete or unknown commands with helpful Tab completion hint
        playSfx("close");
        if (filtered.length > 0) {
          setErrorMsg(`Incomplete command "${raw}" — press Tab to complete "${filtered[0].cmd}" or ↑↓ to select.`);
        } else {
          setErrorMsg(`Unknown command "${raw}".`);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [actions, filtered, selected, query, onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="QA Command Palette"
      data-lenis-prevent
      className="fixed inset-0 z-[80] flex items-start justify-center overscroll-contain bg-ink/80 px-4 pt-16 backdrop-blur-sm sm:pt-24"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <motion.div
        initial={{ opacity: 0, y: -14, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -10, scale: 0.98 }}
        transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
        className="w-full max-w-xl border border-acid/45 bg-panel shadow-[0_24px_80px_rgba(0,0,0,0.85)] chamfer"
      >
        {/* Top search bar */}
        <div className="dither flex items-center gap-2.5 border-b border-line px-4 py-3">
          <FiCommand size={15} className="shrink-0 text-acid" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='Type a command or run "qa-audit"...'
            className="min-w-0 flex-1 bg-transparent font-mono text-xs text-bone placeholder:text-ash focus:outline-none sm:text-sm"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="grid h-7 w-7 cursor-pointer place-items-center border border-line bg-ink text-mute transition-colors hover:border-acid hover:text-acid"
          >
            <FiX size={13} />
          </button>
        </div>

        {/* Inline validation error banner for empty, incomplete, or unknown commands */}
        {errorMsg && (
          <div
            role="alert"
            className="border-b border-rose-400/35 bg-rose-400/10 px-4 py-2 font-mono text-[11px] text-rose-300"
          >
            {errorMsg}
          </div>
        )}

        {/* Live Playwright-style self-test console output */}
        {(auditRunning || auditSteps.length > 0) && (
          <div className="border-b border-line bg-ink px-4 py-3 font-mono text-[11px]">
            <div className="mb-2 flex items-center justify-between text-mute">
              <span className="inline-flex items-center gap-1.5 text-bone">
                <FiTerminal size={12} className="text-acid" />
                npx playwright test portfolio.spec.ts
              </span>
              <span className={auditRunning ? "animate-pulse text-acid" : "text-ash"}>
                {auditRunning ? "RUNNING..." : "1 worker"}
              </span>
            </div>

            <div className="space-y-1">
              {auditSteps.map((st) => (
                <div key={st.name} className="flex items-center justify-between gap-2">
                  <span className="min-w-0 truncate">
                    <span className={st.ok ? "text-acid" : "text-rose-400"}>{st.ok ? "✓" : "✕"}</span>{" "}
                    <span className="text-bone">{st.name}</span>{" "}
                    <span className="text-ash">({st.detail})</span>
                  </span>
                  <span className="shrink-0 tabular-nums text-mute">{st.ms}ms</span>
                </div>
              ))}
            </div>

            {auditSummary && (
              <div className="mt-2.5 flex items-center justify-between border-t border-line/80 pt-2">
                <span className="font-bold text-acid">
                  {auditSummary.passed}/{auditSummary.total} passed ({auditSummary.totalMs}ms)
                </span>
                <button
                  type="button"
                  onClick={startAudit}
                  className="cursor-pointer text-[10px] uppercase tracking-wider text-mute underline-offset-4 hover:text-bone hover:underline"
                >
                  Re-run
                </button>
              </div>
            )}
          </div>
        )}

        {/* Command list */}
        <div data-lenis-prevent className="max-h-80 overflow-y-auto overscroll-contain py-1.5">
          {filtered.length === 0 ? (
            <p className="px-4 py-6 text-center font-mono text-xs text-mute">No matching command.</p>
          ) : (
            filtered.map((item, idx) => {
              const Icon = item.icon;
              const active = idx === selected;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setErrorMsg("");
                    item.run();
                  }}
                  className={`flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-2.5 text-left transition-colors ${
                    active ? "bg-raise text-chalk" : "text-bone hover:bg-raise/60"
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className={`grid h-7 w-7 shrink-0 place-items-center border ${
                        active
                          ? "border-acid bg-acid text-ink"
                          : "border-line bg-ink text-mute"
                      }`}
                    >
                      <Icon size={13} aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate font-mono text-xs font-semibold">{item.label}</div>
                      <div className="truncate text-[11px] text-mute">{item.hint}</div>
                    </div>
                  </div>
                  {item.badge && (
                    <span className="shrink-0 border border-acid/40 bg-ink px-1.5 py-0.5 font-mono text-[9.5px] uppercase tracking-wider text-acid">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>

        {/* Footer keyboard legend */}
        <div className="flex items-center justify-between border-t border-line bg-ink/80 px-4 py-2 font-mono text-[10px] uppercase tracking-wider text-ash">
          <span>↑↓ select · tab complete · ↵ run · esc close</span>
          <span className="text-mute">QA PALETTE // ASIF</span>
        </div>
      </motion.div>
    </div>
  );
}
