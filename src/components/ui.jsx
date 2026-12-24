import { useEffect, useRef, useState } from "react";
import { motion, useInView, useMotionValue, useReducedMotion, useSpring } from "framer-motion";

/* Shared scroll viewport trigger: waits until element is ~10% inside view so animations happen in front of the eye */
export const REVEAL_VIEWPORT = { once: true, amount: "some", margin: "0px 0px -10% 0px" };

const OFFSETS = {
  up: { x: 0, y: 34, scale: 0.96, rotate: 0 },
  left: { x: -56, y: 16, scale: 0.96, rotate: -0.9 },
  right: { x: 56, y: 16, scale: 0.96, rotate: 0.9 },
  down: { x: 0, y: -26, scale: 0.96, rotate: 0 },
};

/* Distinct deterministic pixel-art patterns that fly in from scattered offsets and STAY alive via pure CSS GPU twinkle */
const PIXEL_PATTERNS = {
  // 01 About: crisp diagonal step cluster
  cluster: [
    [0, 0, 1], [1, 0, 0], [3, 0, 2],
    [1, 1, 2], [2, 1, 1], [4, 1, 0],
    [0, 2, 0], [2, 2, 2], [3, 2, 1], [4, 2, 2],
    [1, 3, 1], [3, 3, 0],
  ],
  // 02 Skills: 4-quadrant matrix grid
  matrix: [
    [0, 0, 2], [1, 0, 1], [3, 0, 0], [4, 0, 2],
    [0, 1, 0], [4, 1, 1],
    [1, 2, 1], [2, 2, 2], [3, 2, 1],
    [0, 3, 2], [2, 3, 0], [4, 3, 2],
  ],
  // 04 Projects: server rack status LED bars
  rack: [
    [0, 0, 2], [1, 0, 1], [2, 0, 0], [4, 0, 2],
    [0, 1, 0], [2, 1, 2], [3, 1, 1],
    [1, 2, 2], [3, 2, 0], [4, 2, 1],
    [0, 3, 1], [2, 3, 2], [4, 3, 0],
  ],
  // 05 Contact: wide constellation corner frame
  constellation: [
    [0, 0, 2], [2, 0, 1], [4, 0, 2], [5, 0, 0],
    [1, 1, 0], [3, 1, 2], [5, 1, 1],
    [0, 2, 1], [2, 2, 2], [4, 2, 0],
    [1, 3, 2], [3, 3, 1], [5, 3, 2],
    [0, 4, 0], [2, 4, 1], [4, 4, 2],
  ],
};

/* Flying pixels that scatter outward, spring into a persistent pixel-art cluster on first scroll, and stay gently alive */
export function PixelCluster({ pattern = "cluster", size = 5, gap = 3, className = "" }) {
  const reduce = useReducedMotion();
  const cells = PIXEL_PATTERNS[pattern] || PIXEL_PATTERNS.cluster;
  const cols = pattern === "constellation" ? 6 : 5;
  const rows = pattern === "constellation" ? 5 : 4;
  const width = cols * (size + gap) - gap;
  const height = rows * (size + gap) - gap;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none relative shrink-0 ${className}`}
      style={{ width, height, contain: "layout style" }}
    >
      {cells.map(([cx, cy, kind], i) => {
        const left = cx * (size + gap);
        const top = cy * (size + gap);
        // Deterministic radial scatter angles so pixels arc inward noticeably and lock into formation
        const angle = ((i * 137.5) % 360) * (Math.PI / 180);
        const dist = 52 + ((i * 23) % 64);
        const sx = Math.round(Math.cos(angle) * dist);
        const sy = Math.round(Math.sin(angle) * dist);
        const bg = kind === 2 ? "bg-acid" : kind === 1 ? "bg-bone/75" : "bg-ash/80";
        const twinkle = !reduce && kind === 2;

        if (reduce) {
          return (
            <span
              key={`${cx}-${cy}`}
              className={`absolute block ${bg}`}
              style={{ left, top, width: size, height: size }}
            />
          );
        }

        return (
          <motion.span
            key={`${cx}-${cy}`}
            initial={{ x: sx, y: sy, scale: 0, opacity: 0, rotate: i % 2 === 0 ? -135 : 135 }}
            whileInView={{ x: 0, y: 0, scale: 1, opacity: 1, rotate: 0 }}
            viewport={REVEAL_VIEWPORT}
            transition={{
              type: "spring",
              stiffness: 115,
              damping: 16,
              mass: 0.9,
              delay: 0.08 + i * 0.044,
            }}
            className="absolute block"
            style={{ left, top, width: size, height: size }}
          >
            <span
              className={`block h-full w-full ${bg} ${twinkle ? "animate-pixel-twinkle" : ""}`}
              style={twinkle ? { animationDelay: `${((i * 0.43) % 2.4).toFixed(2)}s` } : undefined}
            />
          </motion.span>
        );
      })}
    </div>
  );
}

const SCRAMBLE_GLYPHS = "01/#@%&*+=-_<>[]";

/* One-shot terminal glyph decode effect on first scroll into view (stops after ~1s -> 0 idle CPU) */
export function ScrambleText({ text, className = "" }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const inView = useInView(ref, REVEAL_VIEWPORT);
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (!inView || reduce) {
      setDisplay(text);
      return;
    }
    let frame = 0;
    const totalFrames = 22;
    const id = setInterval(() => {
      frame += 1;
      const locked = Math.floor((frame / totalFrames) * text.length);
      if (frame >= totalFrames) {
        setDisplay(text);
        clearInterval(id);
        return;
      }
      let out = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === " " || i < locked) {
          out += ch;
        } else {
          out += SCRAMBLE_GLYPHS[(i * 7 + frame * 3) % SCRAMBLE_GLYPHS.length];
        }
      }
      setDisplay(out);
    }, 46);
    return () => clearInterval(id);
  }, [inView, text, reduce]);

  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
}

/* Directional GPU-composited spring reveal with selectable variants for distinct per-section life */
export function Reveal({ children, delay = 0, from = "up", distance, variant = "slide", className = "" }) {
  const reduce = useReducedMotion();
  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  if (variant === "fold") {
    const ry = from === "left" ? 14 : from === "right" ? -14 : 0;
    return (
      <div style={{ perspective: 900 }} className={className}>
        <motion.div
          className="h-full"
          initial={{ opacity: 0, rotateX: 22, rotateY: ry, y: 36, scale: 0.9 }}
          whileInView={{ opacity: 1, rotateX: 0, rotateY: 0, y: 0, scale: 1 }}
          viewport={REVEAL_VIEWPORT}
          transition={{ type: "spring", stiffness: 112, damping: 18, mass: 1.0, delay }}
        >
          {children}
        </motion.div>
      </div>
    );
  }

  if (variant === "blade") {
    return (
      <motion.div
        className={className}
        initial={{ opacity: 0, x: from === "right" ? 56 : -56, scaleX: 0.92 }}
        whileInView={{ opacity: 1, x: 0, scaleX: 1 }}
        viewport={REVEAL_VIEWPORT}
        transition={{ type: "spring", stiffness: 122, damping: 19, mass: 0.95, delay }}
        style={{ transformOrigin: from === "right" ? "right center" : "left center" }}
      >
        {children}
      </motion.div>
    );
  }

  if (variant === "aperture") {
    const dir = from === "right" ? 1 : -1;
    return (
      <motion.div
        className={className}
        initial={{ opacity: 0, x: dir * (distance ?? 76), rotate: dir * 2.2, scale: 0.94 }}
        whileInView={{ opacity: 1, x: 0, rotate: 0, scale: 1 }}
        viewport={REVEAL_VIEWPORT}
        transition={{ type: "spring", stiffness: 115, damping: 18, mass: 0.95, delay }}
      >
        {children}
      </motion.div>
    );
  }

  const base = OFFSETS[from] || OFFSETS.up;
  const x = distance !== undefined && base.x !== 0 ? Math.sign(base.x) * distance : base.x;
  const y = distance !== undefined && base.x === 0 ? Math.sign(base.y) * distance : base.y;

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, x, y, scale: base.scale, rotate: base.rotate }}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1, rotate: 0 }}
      viewport={REVEAL_VIEWPORT}
      transition={{ duration: 0.86, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* Section frame with distinct per-section personality ("decode" | "fold" | "split" | "blade") & persistent living details */
export function Section({ id, index, eyebrow, title, accent, variant = "decode", children, className = "" }) {
  const reduce = useReducedMotion();

  const clusterPattern =
    variant === "fold" ? "matrix" : variant === "blade" ? "rack" : "cluster";

  return (
    <section
      id={id}
      className={`relative mx-auto max-w-6xl scroll-mt-14 px-4 py-14 sm:px-6 sm:py-24 md:py-28 ${className}`}
    >
      <div className="relative mb-9 flex items-end justify-between gap-4 pb-5 sm:mb-14 sm:gap-6 sm:pb-6">
        {/* Distinct header text entrance per section */}
        {variant === "decode" && (
          <Reveal from="left" distance={28}>
            <div className="inline-flex items-center gap-2 border border-line bg-panel px-3 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-bone chamfer-sm">
              <span className="h-1.5 w-1.5 animate-pulse bg-acid" />
              {index} // {eyebrow}
            </div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-bone sm:mt-4 sm:text-5xl md:text-6xl">
              <ScrambleText text={title} />
              {accent && (
                <span className="serif text-acid">
                  {" "}
                  <ScrambleText text={accent} />
                </span>
              )}
            </h2>
          </Reveal>
        )}

        {variant === "fold" && (
          <Reveal variant="fold" from="left">
            <div className="inline-flex items-center gap-2 border border-line bg-panel px-3 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-bone chamfer-sm">
              <span className="h-1.5 w-1.5 bg-acid" />
              {index} // {eyebrow}
            </div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-bone sm:mt-4 sm:text-5xl md:text-6xl">
              {title}
              {accent && <span className="serif text-acid"> {accent}</span>}
            </h2>
          </Reveal>
        )}

        {variant === "split" && (
          <Reveal variant="aperture" from="left" distance={46}>
            <div className="inline-flex items-center gap-2 border border-line bg-panel px-3 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-bone chamfer-sm">
              <span className="h-1.5 w-1.5 animate-ping bg-acid" />
              {index} // {eyebrow}
            </div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-bone sm:mt-4 sm:text-5xl md:text-6xl">
              {title}
              {accent && <span className="serif text-acid"> {accent}</span>}
            </h2>
          </Reveal>
        )}

        {variant === "blade" && (
          <motion.div
            initial={reduce ? false : { clipPath: "inset(0 100% 0 0)", opacity: 0.15 }}
            whileInView={{ clipPath: "inset(0 0% 0 0)", opacity: 1 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
          >
            <div className="inline-flex items-center gap-2 border border-line bg-panel px-3 py-1 font-mono text-[11px] uppercase tracking-[0.2em] text-bone chamfer-sm">
              <span className="h-1.5 w-1.5 bg-acid" />
              {index} // {eyebrow}
            </div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-bone sm:mt-4 sm:text-5xl md:text-6xl">
              {title}
              {accent && <span className="serif text-acid"> {accent}</span>}
            </h2>
          </motion.div>
        )}

        {/* Right side: persistent flying-in PixelCluster that STAYS alive + outlined numeral */}
        <div className="flex shrink-0 items-end gap-3 sm:gap-5">
          {variant !== "split" && (
            <PixelCluster pattern={clusterPattern} size={5} gap={3} className="mb-1 hidden sm:block" />
          )}
          <Reveal from="right" distance={42} delay={0.08} className="shrink-0">
            <span className="outline-num block select-none font-mono text-5xl font-bold leading-none sm:text-7xl md:text-8xl">
              {index}
            </span>
          </Reveal>
        </div>

        {/* Bottom hairline divider — variant="split" keeps a live GPU data packet riding across it */}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px overflow-hidden bg-line/60">
          {!reduce && (
            <motion.div
              className="h-full w-full origin-left bg-line"
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={REVEAL_VIEWPORT}
              transition={{ duration: 1.0, ease: [0.16, 1, 0.3, 1] }}
            />
          )}
          {!reduce && variant === "split" && (
            <span className="animate-packet-ride absolute top-0 left-0 block h-px w-28 bg-gradient-to-r from-transparent via-acid to-transparent" />
          )}
        </div>
      </div>
      {children}
    </section>
  );
}

/* Inverted polarity tag chip */
export function Tag({ children }) {
  return (
    <span className="border border-line bg-raise px-2.5 py-1 font-mono text-xs text-mute transition-colors hover:border-acid hover:bg-acid hover:text-ink">
      {children}
    </span>
  );
}

/* Magnetic pointer attraction wrapper for CTAs & icon actions (Style 2) */
export function Magnet({ children, strength = 0.28, className = "" }) {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 20, mass: 0.4 });
  const sy = useSpring(y, { stiffness: 260, damping: 20, mass: 0.4 });

  const onMove = (e) => {
    if (reduce || !ref.current || window.matchMedia?.("(pointer: coarse)").matches) return;
    const rect = ref.current.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    x.set(dx * strength);
    y.set(dy * strength);
  };

  const reset = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.div
      ref={ref}
      style={reduce ? undefined : { x: sx, y: sy }}
      onMouseMove={onMove}
      onMouseLeave={reset}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
}
