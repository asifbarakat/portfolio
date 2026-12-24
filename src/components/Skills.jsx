import { motion, useReducedMotion } from "framer-motion";
import { Section, Reveal, REVEAL_VIEWPORT } from "./ui";
import { skillGroups } from "../data/portfolio";
import { playSfx } from "../utils/sfx";

/* 3D perspective card unfold + cascading diagonal chip boot-up + clean exact per-chip hover */
export default function Skills() {
  const reduce = useReducedMotion();

  return (
    <Section id="skills" index="02" eyebrow="what I work with" title="The" accent="toolchain." variant="fold">
      <div className="grid gap-4 md:grid-cols-2">
        {skillGroups.map((group, index) => (
          <Reveal
            key={group.title}
            variant="fold"
            from={index % 2 === 0 ? "left" : "right"}
            delay={index * 0.12}
            className="bg-ink"
          >
            <div className="h-full border border-line bg-panel p-5 transition-colors duration-150 hover:border-ash chamfer sm:p-7">
              <div className="mb-4 flex items-baseline justify-between gap-3 border-b border-line pb-3 sm:mb-5">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span className="shrink-0 bg-acid px-1.5 py-0.5 font-mono text-[11px] font-bold text-ink">
                    0{index + 1}
                  </span>
                  <h3 className="font-semibold leading-snug tracking-tight text-bone">{group.title}</h3>
                </div>
                <span className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap font-mono text-xs text-mute">
                  <span
                    aria-hidden="true"
                    className="animate-pixel-twinkle h-1.5 w-1.5 bg-acid"
                    style={{ animationDelay: `${(index * 0.65).toFixed(2)}s` }}
                  />
                  {String(group.items.length).padStart(2, "0")} items
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {group.items.map((item, chipIdx) =>
                  reduce ? (
                    <button
                      key={item}
                      type="button"
                      onClick={() => playSfx("chip")}
                      className="cursor-pointer border border-line bg-ink px-3 py-1.5 font-sans text-xs font-medium text-mute transition-colors duration-150 hover:border-acid hover:bg-raise hover:text-acid focus-visible:border-acid focus-visible:text-acid focus-visible:outline-none active:scale-95"
                    >
                      {item}
                    </button>
                  ) : (
                    <motion.button
                      key={item}
                      type="button"
                      onClick={() => playSfx("chip")}
                      initial={{ opacity: 0, scale: 0.65, y: 12 }}
                      whileInView={{ opacity: 1, scale: 1, y: 0 }}
                      viewport={REVEAL_VIEWPORT}
                      transition={{
                        type: "spring",
                        stiffness: 185,
                        damping: 19,
                        delay: Math.min(0.68, 0.1 + index * 0.1 + chipIdx * 0.038),
                      }}
                      className="cursor-pointer border border-line bg-ink px-3 py-1.5 font-sans text-xs font-medium text-mute transition-colors duration-150 hover:border-acid hover:bg-raise hover:text-acid focus-visible:border-acid focus-visible:text-acid focus-visible:outline-none active:scale-95"
                    >
                      {item}
                    </motion.button>
                  )
                )}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
