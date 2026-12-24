import NumberFlow from "@number-flow/react";
import { motion, useReducedMotion } from "framer-motion";
import { FiBriefcase } from "react-icons/fi";
import { HiAcademicCap } from "react-icons/hi";
import { Section, Reveal, REVEAL_VIEWPORT } from "./ui";
import { education, experience } from "../data/portfolio";

const pillars = [
  [
    "Multi-tenant SaaS & LMS flows",
    "Playwright (TypeScript) suites guarding course builders, no-code/AI site editors, enrollments, and role-based tenant isolation.",
  ],
  [
    "White-label mobile & real-time sync",
    "Appium & mobile QA across branded iOS/Android apps, live classes, community feeds, and web-to-mobile state synchronization.",
  ],
  [
    "Checkout, billing & API contracts",
    "Postman schema, status, and webhook validation protecting multi-tier checkouts, upsells, subscriptions, and In-App Purchases.",
  ],
  [
    "Load & concurrency engineering",
    "Grafana k6 spike, soak, and stress benchmarks modeling launch-day traffic bursts and live sessions against strict P95 SLAs.",
  ],
];

export default function About() {
  const reduce = useReducedMotion();

  return (
    <Section id="about" index="01" eyebrow="who I am" title="Quality is" accent="engineered." variant="decode">
      <div className="grid gap-8 sm:gap-12 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="min-w-0">
          <Reveal from="left">
            <p className="text-xl leading-snug tracking-tight text-bone sm:text-3xl">
              I'm an <span className="text-acid">SQA Engineer at AppifyLab</span>, building the automated safety net
              behind multi-tenant SaaS, LMS, and white-label mobile releases—measurable, fast, and honest about where
              systems break.
            </p>
          </Reveal>

          <Reveal from="left" delay={0.08}>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-mute sm:mt-6 sm:text-base">
              Coming from a Computer Science &amp; Engineering background, I approach testing architecturally:
              understanding not just <em>what</em> broke, but <em>why</em> the system behaved that way under load.
            </p>
          </Reveal>

          <div className="relative mt-8 sm:mt-10">
            {/* Persistent acid-lime engineering rail that draws downward on first scroll */}
            <motion.div
              aria-hidden="true"
              className="pointer-events-none absolute top-0 bottom-0 left-0 w-[2px] origin-top bg-gradient-to-b from-acid via-acid/45 to-line"
              initial={reduce ? false : { scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={REVEAL_VIEWPORT}
              transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
            />
            <ul className="divide-y divide-line border-y border-line pl-3 sm:pl-4">
              {pillars.map(([title, body], i) => (
                <Reveal key={title} from="left" distance={34} delay={0.1 * i}>
                  <li className="group grid grid-cols-[2.25rem_1fr] gap-3 py-4 transition-colors hover:bg-panel sm:grid-cols-[3rem_1fr] sm:gap-4 sm:px-3 sm:py-5">
                    <span className="font-mono text-sm text-acid transition-transform group-hover:translate-x-1">
                      0{i + 1}
                    </span>
                    <div>
                      <h3 className="font-semibold text-bone">{title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-mute">{body}</p>
                    </div>
                  </li>
                </Reveal>
              ))}
            </ul>
          </div>
        </div>

        <div className="min-w-0 space-y-5 sm:space-y-6">
          {/* Laser scanline shutter reveal on the AppifyLab card */}
          <motion.div
            className="relative"
            initial={reduce ? false : { clipPath: "inset(0 0 100% 0)", opacity: 0.3 }}
            whileInView={{ clipPath: "inset(0 0 0% 0)", opacity: 1 }}
            viewport={REVEAL_VIEWPORT}
            transition={{ duration: 1.05, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
          >
            {!reduce && (
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[2px] bg-acid shadow-[0_0_14px_#c8f542]"
                initial={{ y: 0, opacity: 1 }}
                whileInView={{ y: 380, opacity: 0 }}
                viewport={REVEAL_VIEWPORT}
                transition={{ duration: 1.15, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
              />
            )}
            <div className="ticks relative border border-line bg-panel p-5 chamfer sm:p-6">
              <div className="flex items-center justify-between">
                <span className="grid h-10 w-10 place-items-center border border-line bg-raise text-acid chamfer-sm">
                  <FiBriefcase size={18} />
                </span>
                <span className="inline-flex items-center gap-1.5 border border-acid/40 bg-ink px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-acid chamfer-sm">
                  <span className="h-1.5 w-1.5 animate-pulse bg-acid" />
                  {experience.period}
                </span>
              </div>
              <p className="mt-5 text-xl font-semibold text-bone">{experience.role}</p>
              <p className="font-mono text-sm text-acid">{experience.company}</p>
              <p className="mt-3 text-sm leading-relaxed text-mute">{experience.description}</p>
              {experience.productDomains?.length > 0 && (
                <div className="mt-4 border-t border-line/80 pt-3.5">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-ash">Product surfaces tested</p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {experience.productDomains.map((domain) => (
                      <span
                        key={domain}
                        className="border border-acid/30 bg-ink px-2.5 py-1 font-mono text-[11px] text-bone"
                      >
                        {domain}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div className="mt-4 flex flex-wrap gap-1.5">
                {experience.highlights.map((h) => (
                  <span key={h} className="border border-line bg-raise px-2.5 py-1 font-mono text-[11px] text-mute">
                    {h}
                  </span>
                ))}
              </div>
              {experience.previousRole && (
                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-4 font-mono text-[11px]">
                  <span className="text-mute">
                    Prev: <span className="text-bone">{experience.previousRole.role}</span>
                  </span>
                  <span className="shrink-0 uppercase tracking-wider text-acid">
                    {experience.previousRole.status}
                  </span>
                </div>
              )}
            </div>
          </motion.div>

          <Reveal from="up" delay={0.14}>
            <div className="dither border border-line bg-panel p-5 chamfer sm:p-6">
              <span className="grid h-10 w-10 place-items-center border border-line bg-raise text-chalk chamfer-sm">
                <HiAcademicCap size={20} />
              </span>
              <p className="mt-5 font-mono text-[11px] uppercase tracking-widest text-mute">Education</p>
              <p className="mt-1 text-lg font-semibold text-bone">{education.degree}</p>
              <p className="text-sm text-mute">{education.institution}</p>
              <div className="mt-5 flex items-baseline gap-2 border-t border-line pt-4">
                <span className="font-mono text-4xl font-semibold tracking-tight text-acid tabular-nums">
                  <NumberFlow value={3.8} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} />
                </span>
                <span className="font-mono text-xs text-mute">/ 4.0 CGPA</span>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </Section>
  );
}
