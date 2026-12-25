import { motion } from 'framer-motion'
import { SKILL_GROUPS } from '../data/portfolio'
import { HairlineRule } from './MotionPrimitives'
import { EDITORIAL_EASE } from './motion'

export function TechStackMatrix() {
  return (
    <section
      id="stack"
      aria-labelledby="stack-heading"
      className="border-b border-line-strong py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
              03 — Craft &amp; Tools
            </p>
            <h2
              id="stack-heading"
              className="mt-3 font-serif text-[clamp(2.5rem,5.5vw,4.1rem)] font-normal leading-[1] tracking-[-0.025em] text-ink"
            >
              Technical <span className="italic text-accent">repertoire</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-muted">
            Grouped honestly by discipline — no arbitrary percentage bars, just tools used in
            shipped work and coursework.
          </p>
        </div>

        <HairlineRule className="mt-10" />

        <div className="divide-y divide-line border-b border-line">
          {SKILL_GROUPS.map((group, idx) => (
            <motion.div
              key={group.id}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.35 }}
              transition={{ duration: 0.45, delay: idx * 0.03, ease: EDITORIAL_EASE }}
              className="group grid gap-3 py-6 transition-colors hover:bg-surface-elevated/45 sm:grid-cols-12 sm:items-baseline sm:gap-6 sm:px-3"
            >
              <div className="flex items-baseline gap-3 sm:col-span-4">
                <span className="font-mono text-[10.5px] tabular-nums text-subtle">
                  0{idx + 1}
                </span>
                <h3 className="font-serif text-[1.6rem] leading-tight tracking-[-0.015em] text-ink transition-colors group-hover:text-accent">
                  {group.domain}
                </h3>
              </div>

              <div className="sm:col-span-8">
                <p className="text-[15px] leading-[1.7] text-muted transition-colors group-hover:text-ink">
                  {group.skills.map((skill, sIdx) => (
                    <span key={skill}>
                      {skill}
                      {sIdx < group.skills.length - 1 && (
                        <span className="mx-2 text-accent/60" aria-hidden="true">
                          ·
                        </span>
                      )}
                    </span>
                  ))}
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
