import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { AnimatePresence, motion, useScroll, useSpring, MotionConfig } from "framer-motion";
import Background from "./components/Background";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import About from "./components/About";
import Skills from "./components/Skills";
import Research from "./components/Research";
import Projects from "./components/Projects";
import Contact from "./components/Contact";
import Footer from "./components/Footer";
import SectionRail from "./components/SectionRail";
import { playSfx } from "./utils/sfx";

const CommandPalette = lazy(() => import("./components/CommandPalette"));
const QaXRay = lazy(() => import("./components/QaXRay"));

function isTypingTarget(el) {
  if (!el) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || el.isContentEditable;
}

export default function App() {
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [autoAudit, setAutoAudit] = useState(false);
  const [xrayOn, setXrayOn] = useState(false);
  const lenisRef = useRef(null);
  const paletteOpenRef = useRef(false);
  paletteOpenRef.current = paletteOpen;

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 30,
    restDelta: 0.001,
  });

  const openPalette = useCallback((runAudit = false) => {
    setAutoAudit(Boolean(runAudit));
    setPaletteOpen(true);
    playSfx("open");
  }, []);

  const closePalette = useCallback(() => {
    setPaletteOpen(false);
    setAutoAudit(false);
    playSfx("close");
  }, []);

  const toggleXray = useCallback(() => {
    setXrayOn((prev) => {
      const next = !prev;
      playSfx(next ? "open" : "close");
      return next;
    });
  }, []);

  useEffect(() => {
    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.068,
      wheelMultiplier: 0.85,
      smoothWheel: true,
      anchors: { offset: -24 },
      respectReducedMotion: true,
    });
    lenisRef.current = lenis;
    const onVisibility = () => {
      if (document.hidden) lenis.stop();
      else if (!paletteOpenRef.current) lenis.start();
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      lenisRef.current = null;
      lenis.destroy();
    };
  }, []);

  // Lock background page scroll (both Lenis and native overflow) whenever the command modal is open
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!paletteOpen) {
      if (!document.hidden) lenis?.start();
      return;
    }
    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    lenis?.stop();
    document.documentElement.style.overflow = "hidden";
    document.body.style.overflow = "hidden";
    return () => {
      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      if (!document.hidden) lenisRef.current?.start();
    };
  }, [paletteOpen]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setAutoAudit(false);
        setPaletteOpen((open) => {
          playSfx(open ? "close" : "open");
          return !open;
        });
        return;
      }
      if (isTypingTarget(document.activeElement)) return;
      if (e.key === "/" && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        openPalette(false);
      } else if (e.key.toLowerCase() === "x" && !e.metaKey && !e.ctrlKey && !e.altKey && !paletteOpen) {
        toggleXray();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [openPalette, toggleXray, paletteOpen]);

  return (
    <MotionConfig reducedMotion="user">
      <a href="#main" className="skip-link">
        Skip to content
      </a>

      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-acid"
      />

      <Background />
      <Navbar onOpenPalette={() => openPalette(false)} />
      <SectionRail onOpenPalette={() => openPalette(false)} xrayOn={xrayOn} />

      <main id="main" className="overflow-x-clip">
        <Hero />
        <About />
        <Skills />
        <Research />
        <Projects />
        <Contact />
      </main>

      <Footer
        onOpenAudit={() => openPalette(true)}
        xrayOn={xrayOn}
        onToggleXray={toggleXray}
      />

      <Suspense fallback={null}>
        <AnimatePresence>
          {paletteOpen && (
            <CommandPalette
              onClose={closePalette}
              xrayOn={xrayOn}
              onToggleXray={toggleXray}
              initialAudit={autoAudit}
            />
          )}
        </AnimatePresence>
      </Suspense>

      {xrayOn && (
        <Suspense fallback={null}>
          <QaXRay onExit={() => setXrayOn(false)} />
        </Suspense>
      )}
    </MotionConfig>
  );
}
