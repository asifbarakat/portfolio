import { useEffect, useRef, useState } from "react";
import { FiCheck, FiCopy, FiCrosshair, FiX } from "react-icons/fi";
import { playSfx } from "../utils/sfx";

function buildPlaywrightLocator(el) {
  if (!el || !(el instanceof Element)) return "page";
  const tag = el.tagName.toLowerCase();
  const id = el.id ? `#${el.id}` : "";
  if (id) return `page.locator('${tag}${id}')`;

  const aria = el.getAttribute("aria-label");
  if (aria) {
    const clean = aria.slice(0, 34).replace(/'/g, "");
    return `page.getByLabel('${clean}')`;
  }

  const role = el.getAttribute("role");
  const text = (el.textContent || "").replace(/\s+/g, " ").trim();
  if (tag === "button" || role === "button" || role === "tab") {
    const clean = text.slice(0, 26).replace(/'/g, "");
    return clean ? `page.getByRole('${role || "button"}', { name: '${clean}' })` : `page.locator('${tag}')`;
  }
  if (tag === "a") {
    const href = el.getAttribute("href");
    if (href && href.startsWith("#")) return `page.locator('a[href="${href}"]')`;
    const clean = text.slice(0, 26).replace(/'/g, "");
    return clean ? `page.getByRole('link', { name: '${clean}' })` : `page.locator('a')`;
  }
  if (/^h[1-4]$/.test(tag) && text) {
    const clean = text.slice(0, 28).replace(/'/g, "");
    return `page.getByRole('heading', { name: '${clean}' })`;
  }
  const section = el.closest("section[id]");
  if (section) return `page.locator('section#${section.id} ${tag}')`;
  return `page.locator('${tag}')`;
}

/* Lazy-loaded Playwright Locator X-Ray Inspector (0% CPU/memory when disabled) */
export default function QaXRay({ onExit }) {
  const [target, setTarget] = useState(null);
  const [copied, setCopied] = useState(false);
  const rafRef = useRef(0);
  const lastElRef = useRef(null);
  const locatorRef = useRef("");

  useEffect(() => {
    const onMove = (e) => {
      const el = document.elementFromPoint(e.clientX, e.clientY);
      if (!el || el.closest?.('[data-qa-xray="true"]') || el === document.documentElement || el === document.body) {
        return;
      }
      if (el === lastElRef.current) return;
      lastElRef.current = el;

      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        if (r.width < 4 || r.height < 4) return;
        const locator = buildPlaywrightLocator(el);
        locatorRef.current = locator;
        setTarget({
          x: r.left,
          y: r.top,
          w: r.width,
          h: r.height,
          locator,
          dims: `${Math.round(r.width)}×${Math.round(r.height)}px`,
        });
      });
    };

    const onScroll = () => {
      if (!lastElRef.current) return;
      const r = lastElRef.current.getBoundingClientRect();
      setTarget((prev) => (prev ? { ...prev, x: r.left, y: r.top, w: r.width, h: r.height } : null));
    };

    const onKey = async (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onExit();
      } else if ((e.key === "c" || e.key === "C") && !e.ctrlKey && !e.metaKey && locatorRef.current) {
        try {
          await navigator.clipboard.writeText(locatorRef.current);
          playSfx("copy");
          setCopied(true);
          setTimeout(() => setCopied(false), 1400);
        } catch {
          // clipboard unavailable
        }
      }
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("keydown", onKey);
    };
  }, [onExit]);

  const copyCurrent = async () => {
    if (!target?.locator) return;
    try {
      await navigator.clipboard.writeText(target.locator);
      playSfx("copy");
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      // ignore
    }
  };

  return (
    <>
      {/* Live element bounding box + Playwright locator badge */}
      {target && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed top-0 left-0 z-[75] border border-acid bg-acid/[0.06]"
          style={{
            transform: `translate3d(${target.x.toFixed(1)}px, ${target.y.toFixed(1)}px, 0)`,
            width: `${target.w.toFixed(1)}px`,
            height: `${target.h.toFixed(1)}px`,
            willChange: "transform, width, height",
          }}
        >
          <div
            className="absolute left-0 flex max-w-[90vw] items-center gap-2 whitespace-nowrap border border-acid bg-ink/95 px-2 py-0.5 font-mono text-[10px] text-acid shadow-lg"
            style={{ top: target.y > 28 ? "-24px" : `${target.h + 4}px` }}
          >
            <span className="truncate max-w-[360px]">{target.locator}</span>
            <span className="border-l border-line pl-1.5 text-bone">{target.dims}</span>
          </div>
        </div>
      )}

      {/* Floating bottom-right HUD pill */}
      <div
        data-qa-xray="true"
        role="status"
        className="fixed right-4 bottom-4 z-[78] flex items-center gap-2 border border-acid bg-ink/95 px-3 py-2 font-mono text-[10.5px] uppercase tracking-wider text-bone shadow-[0_12px_40px_rgba(0,0,0,0.85)] chamfer-sm"
      >
        <FiCrosshair size={13} className="animate-pulse text-acid" aria-hidden="true" />
        <span className="text-acid">X-RAY</span>
        <span className="hidden text-mute sm:inline">hover to inspect · [C] copy</span>
        {target && (
          <button
            type="button"
            onClick={copyCurrent}
            className="inline-flex cursor-pointer items-center gap-1 border border-line bg-panel px-2 py-0.5 text-[10px] text-bone hover:border-acid hover:text-acid"
          >
            {copied ? <FiCheck size={11} className="text-acid" /> : <FiCopy size={11} />}
            {copied ? "Copied" : "Copy"}
          </button>
        )}
        <button
          type="button"
          onClick={onExit}
          aria-label="Exit Playwright X-Ray Inspector"
          className="inline-flex cursor-pointer items-center gap-1 border border-line bg-panel px-2 py-0.5 text-[10px] text-mute hover:border-acid hover:text-acid"
        >
          <FiX size={11} /> Esc
        </button>
      </div>
    </>
  );
}
