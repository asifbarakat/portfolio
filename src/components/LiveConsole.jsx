import { useEffect, useRef, useState } from "react";
import NumberFlow from "@number-flow/react";
import { motion, useReducedMotion } from "framer-motion";
import { FiZap } from "react-icons/fi";
import { playSfx } from "../utils/sfx";

const SCENARIOS = {
  checkout: {
    id: "checkout",
    label: "Checkout",
    cmd: "$ k6 run --vus 500 lms-checkout.js",
    maxVus: 500,
    baseMs: 50,
    spanMs: 20,
    rows: [
      { label: "e2e_lms_checkout", start: 0, width: 46, ms: "412ms" },
      { label: "api_billing_hook", start: 16, width: 24, ms: "96ms" },
      { label: "appium_whitelabel", start: 30, width: 38, ms: "1.2s" },
      { label: "k6_checkout_500vu", start: 42, width: 58, ms: "30s" },
    ],
  },
  api: {
    id: "api",
    label: "Billing API",
    cmd: "$ newman run billing-webhooks.json",
    maxVus: 180,
    baseMs: 38,
    spanMs: 14,
    rows: [
      { label: "auth_rbac_tenant", start: 0, width: 26, ms: "64ms" },
      { label: "schema_assert_200", start: 18, width: 22, ms: "48ms" },
      { label: "iap_receipt_sync", start: 34, width: 36, ms: "184ms" },
      { label: "webhook_replay", start: 54, width: 42, ms: "112ms" },
    ],
  },
  stream: {
    id: "stream",
    label: "Live Stream",
    cmd: "$ k6 run --vus 1200 live-burst.js",
    maxVus: 1200,
    baseMs: 62,
    spanMs: 22,
    rows: [
      { label: "ws_chat_fanout", start: 0, width: 38, ms: "78ms" },
      { label: "hls_stream_join", start: 14, width: 44, ms: "320ms" },
      { label: "mobile_push_sync", start: 38, width: 32, ms: "215ms" },
      { label: "k6_burst_1200vu", start: 46, width: 54, ms: "45s" },
    ],
  },
};

const SCENARIO_LIST = Object.values(SCENARIOS);
const N = 48;
const SLA = 100;

/* Interactive Unova-styled live QA telemetry console with scenario switcher + SLA spike injection */
export default function LiveConsole() {
  const rootRef = useRef(null);
  const [inView, setInView] = useState(true);
  const [scenarioId, setScenarioId] = useState("checkout");
  const [vus, setVus] = useState(320);
  const [series, setSeries] = useState(() => Array.from({ length: N }, (_, i) => 58 + Math.sin(i / 4) * 5));
  const [checks, setChecks] = useState(2480);
  const [spikeTicks, setSpikeTicks] = useState(0);
  const spikeRef = useRef(0);
  const t = useRef(22);
  const reduce = useReducedMotion();

  const scenario = SCENARIOS[scenarioId];

  const selectScenario = (id) => {
    if (id === scenarioId) return;
    const next = SCENARIOS[id];
    setScenarioId(id);
    spikeRef.current = 0;
    setSpikeTicks(0);
    setVus(Math.round(next.maxVus * 0.65));
    setSeries(Array.from({ length: N }, (_, i) => next.baseMs + next.spanMs * 0.45 + Math.sin(i / 4) * 4));
    playSfx("chip");
  };

  const injectSpike = () => {
    spikeRef.current = 5;
    setSpikeTicks(5);
    setSeries((s) => [...s.slice(1), 132 + Math.random() * 14]);
    setVus(Math.round(scenario.maxVus * 1.35));
    playSfx("shader");
  };

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setInView(Boolean(entries[0]?.isIntersecting)),
      { rootMargin: "100px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduce) {
      setVus(scenario.maxVus);
      setSeries(Array.from({ length: N }, (_, i) => scenario.baseMs + scenario.spanMs * 0.6 + Math.sin(i / 3) * 4));
      setChecks(12840);
      return;
    }
    if (!inView) return;
    const id = setInterval(() => {
      if (document.hidden) return;
      t.current += 1;
      const phase = t.current % 140;
      const ramp =
        phase < 35 ? phase / 35 : phase < 100 ? 1 : (140 - phase) / 40;
      const activeSpike = spikeRef.current;
      if (activeSpike > 0) {
        spikeRef.current = activeSpike - 1;
        setSpikeTicks(activeSpike - 1);
      }
      const targetVus = activeSpike > 0 ? scenario.maxVus * 1.3 : scenario.maxVus * ramp;
      setVus(Math.round(targetVus));
      setSeries((s) => {
        const spikeBoost = activeSpike > 0 ? 48 + activeSpike * 7 : 0;
        const base = scenario.baseMs + ramp * scenario.spanMs + spikeBoost;
        return [...s.slice(1), Math.min(156, Math.max(32, base + (Math.random() - 0.5) * 9))];
      });
      setChecks((c) => c + Math.round(6 + targetVus / 20));
    }, 750);
    return () => clearInterval(id);
  }, [reduce, inView, scenario]);

  const p95 = Math.round(series[series.length - 1]);
  const y = (v) => 40 - ((Math.min(160, Math.max(30, v)) - 30) / 130) * 40;
  const pts = series.map((v, i) => `${(i / (N - 1)) * 100},${y(v).toFixed(2)}`).join(" ");
  const ok = p95 < SLA;

  return (
    <div
      ref={rootRef}
      role="region"
      aria-label="Interactive load-test dashboard with scenario switcher and spike fault injection"
      style={{ contain: "layout style" }}
      className="ticks border border-line bg-panel chamfer"
    >
      {/* Dithered Unova terminal bar */}
      <div className="dither flex items-center justify-between gap-2 border-b border-line px-3.5 py-2.5 sm:px-4 sm:py-3">
        <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
          <span className="h-2.5 w-2.5 shrink-0 bg-line" />
          <span className="h-2.5 w-2.5 shrink-0 bg-ash" />
          <span className="h-2.5 w-2.5 shrink-0 bg-chalk" />
          <span className="ml-1 min-w-0 truncate font-mono text-[10.5px] text-mute sm:ml-3 sm:text-xs">
            {scenario.cmd}
          </span>
        </div>
        <span
          className={`inline-flex shrink-0 items-center gap-1.5 px-2 py-0.5 font-mono text-[10.5px] font-bold uppercase tracking-widest chamfer-sm ${
            ok ? "bg-acid text-ink" : "bg-rose-400 text-ink"
          }`}
        >
          <span className="h-1.5 w-1.5 animate-pulse bg-ink" />
          {ok ? "live" : "breach"}
        </span>
      </div>

      {/* Interactive AppifyLab scenario switcher + fault injector */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 border-b border-line bg-ink/70 px-3 py-2 sm:px-4">
        <div className="flex flex-wrap items-center gap-1" role="tablist" aria-label="QA test scenarios">
          {SCENARIO_LIST.map((sc) => {
            const active = sc.id === scenarioId;
            return (
              <button
                key={sc.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => selectScenario(sc.id)}
                className={`cursor-pointer border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider transition-colors active:scale-95 ${
                  active
                    ? "border-acid bg-acid/12 text-acid"
                    : "border-line bg-panel text-mute hover:border-ash hover:text-bone"
                }`}
              >
                {sc.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={injectSpike}
          disabled={reduce}
          title="Inject simulated traffic spike across 100ms SLA threshold"
          className={`inline-flex cursor-pointer items-center gap-1 border px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider transition-colors active:scale-95 disabled:opacity-40 ${
            spikeTicks > 0
              ? "border-rose-400 bg-rose-400/15 text-rose-300"
              : "border-line bg-panel text-chalk hover:border-acid hover:text-acid"
          }`}
        >
          <FiZap size={10} aria-hidden="true" />
          {spikeTicks > 0 ? "Mitigating..." : "Inject spike"}
        </button>
      </div>

      {/* Metrics via NumberFlow (plain static snapshot when reduced motion is enabled) */}
      <div className="grid grid-cols-3 divide-x divide-line border-b border-line">
        <div className="px-2.5 py-2.5 sm:px-4 sm:py-3">
          <div className="font-mono text-lg font-semibold tabular-nums text-bone sm:text-2xl">
            {reduce ? vus : <NumberFlow value={vus} />}
          </div>
          <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-mute sm:text-[11px]">virtual users</div>
        </div>
        <div className="px-2.5 py-2.5 sm:px-4 sm:py-3">
          <div
            className={`font-mono text-lg font-semibold tabular-nums transition-colors sm:text-2xl ${
              ok ? "text-acid" : "text-rose-400"
            }`}
          >
            {reduce ? `${p95}ms` : <NumberFlow value={p95} suffix="ms" />}
          </div>
          <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-mute sm:text-[11px]">p95 latency</div>
        </div>
        <div className="px-2.5 py-2.5 sm:px-4 sm:py-3">
          <div className="font-mono text-lg font-semibold tabular-nums text-bone sm:text-2xl">
            {reduce ? checks.toLocaleString() : <NumberFlow value={checks} />}
          </div>
          <div className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-mute sm:text-[11px]">checks passed</div>
        </div>
      </div>

      {/* Monochrome sparkline with live SLA threshold line */}
      <div className="border-b border-line px-3.5 py-3 sm:px-4 sm:py-4">
        <div className="mb-2 flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-mute">
          <span>p95 over time</span>
          <span className={ok ? "text-ash" : "text-rose-400"}>
            {ok ? `sla ${SLA}ms` : `sla breach > ${SLA}ms`}
          </span>
        </div>
        <svg viewBox="0 0 100 40" preserveAspectRatio="none" className="h-16 w-full sm:h-20">
          <line
            x1="0"
            x2="100"
            y1={y(SLA)}
            y2={y(SLA)}
            stroke={ok ? "#71717a" : "#fb7185"}
            strokeWidth="1"
            strokeDasharray="3 3"
            vectorEffect="non-scaling-stroke"
            opacity="0.85"
          />
          <polyline
            points={pts}
            fill="none"
            stroke={ok ? "#c8f542" : "#fb7185"}
            strokeWidth="2"
            strokeLinejoin="round"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      {/* Waterfall bars */}
      <div className="space-y-2.5 px-3.5 py-3.5 sm:px-4 sm:py-4">
        {scenario.rows.map((r, i) => (
          <div key={`${scenarioId}-${r.label}`} className="grid grid-cols-[118px_1fr_38px] items-center gap-2 sm:grid-cols-[136px_1fr_44px] sm:gap-3">
            <span className="truncate font-mono text-[11px] text-mute">{r.label}</span>
            <div className="relative h-2 bg-raise">
              <motion.div
                className={`absolute top-0 h-2 origin-left ${ok ? "bg-chalk" : "bg-rose-400"}`}
                style={{ left: `${r.start}%`, width: `${r.width}%` }}
                initial={{ scaleX: reduce ? 1 : 0 }}
                animate={reduce || !inView ? { scaleX: 1 } : { scaleX: [0, 1, 1, 0] }}
                transition={
                  reduce || !inView
                    ? { duration: 0 }
                    : { duration: 6, times: [0, 0.3, 0.88, 1], repeat: Infinity, delay: i * 0.45, ease: "easeOut" }
                }
              />
            </div>
            <span className="text-right font-mono text-[11px] text-bone">{r.ms}</span>
          </div>
        ))}
      </div>
      <p className="border-t border-line px-4 py-2 font-mono text-[11px] text-mute">
        interactive qa telemetry · click scenario or inject spike
      </p>
    </div>
  );
}
