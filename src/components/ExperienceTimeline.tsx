import { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { CERTIFICATIONS, TIMELINE } from '../data/portfolio'
import { HairlineRule } from './MotionPrimitives'
import { EDITORIAL_EASE } from './motion'

export function ExperienceTimeline() {
  const railRef = useRef<HTMLOListElement>(null)
  const { scrollYProgress } = useScroll({
    target: railRef,
    offset: ['start 75%', 'end 60%'],
  })
  const railScaleY = useTransform(scrollYProgress, [0, 1], [0, 1])
  return (
    <section
      id="experience"
      aria-labelledby="experience-heading"
      className="border-b border-line-strong py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Sticky Monograph Column */}
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
                02 — About &amp; Track Record
              </p>
              <h2
                id="experience-heading"
                className="mt-3 font-serif text-[clamp(2.4rem,4.6vw,3.5rem)] font-normal leading-[1.02] tracking-[-0.025em] text-ink"
              >
                Experience, <span className="italic text-accent">honors</span> &amp; schooling
              </h2>
              <p className="mt-5 text-[15px] leading-[1.72] text-muted">
                I care about clear database schemas, strict access boundaries, and testing APIs
                before wiring a single pixel of UI. My work sits where Cyber Security discipline
                meets practical Generative AI.
              </p>

              {/* Typographic Honor Plaque (zero SaaS pill glow) */}
              <div className="mt-8 border-t border-b border-gold-border py-5">
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-gold">
                  National Recognition · 2025
                </p>
                <p className="mt-1.5 font-serif text-2xl leading-snug text-ink">
                  Winner, <em className="italic text-gold">AI Odyssey</em>
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-muted">
                  Indian Institute of Technology, Kharagpur
                </p>
              </div>
            </div>
          </div>

          {/* Right Hairline Ledger with Scroll-Linked Drawing Ink Rail */}
          <div className="lg:col-span-8">
            <HairlineRule />
            <ol ref={railRef} className="relative divide-y divide-line border-b border-line">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-0 top-0 hidden w-[1.5px] bg-line sm:block"
              />
              <motion.span
                aria-hidden="true"
                style={{ scaleY: railScaleY, transformOrigin: '50% 0%' }}
                className="pointer-events-none absolute bottom-0 left-0 top-0 hidden w-[1.5px] bg-accent sm:block"
              />
              {TIMELINE.map((item, idx) => {
                const isHonor = item.type === 'honor'
                return (
                  <motion.li
                    key={item.id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.25 }}
                    transition={{ duration: 0.55, delay: idx * 0.05, ease: EDITORIAL_EASE }}
                    className="py-8 sm:pl-7"
                  >
                    <div className="grid gap-3 sm:grid-cols-12 sm:gap-6">
                      <div className="sm:col-span-4">
                        <time className="font-mono text-[11px] uppercase tracking-[0.08em] tabular-nums text-subtle">
                          {item.period}
                        </time>
                        <p className="mt-1 font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted">
                          {item.location}
                        </p>
                      </div>

                      <div className="sm:col-span-8">
                        <h3
                          className={`font-serif text-[1.8rem] leading-[1.12] tracking-[-0.015em] ${
                            isHonor ? 'italic text-gold' : 'text-ink'
                          }`}
                        >
                          {item.role}
                        </h3>
                        <p className="mt-1 text-sm font-medium text-ink/85">
                          {item.organization}
                          {item.badge && (
                            <span className="ml-2 font-mono text-[11px] font-normal text-subtle">
                              — {item.badge}
                            </span>
                          )}
                        </p>

                        <ul className="mt-4 space-y-2">
                          {item.bullets.map((bullet) => (
                            <li
                              key={bullet}
                              className="flex items-start gap-3 text-[14.5px] leading-[1.68] text-muted"
                            >
                              <span
                                className={`mt-2.5 h-px w-3 shrink-0 ${
                                  isHonor ? 'bg-gold' : 'bg-accent'
                                }`}
                                aria-hidden="true"
                              />
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </motion.li>
                )
              })}
            </ol>

            {/* Certifications Index */}
            <div className="mt-16">
              <p className="pb-3 font-mono text-[11px] uppercase tracking-[0.14em] text-subtle">
                Certifications &amp; Credentials
              </p>
              <HairlineRule />
              <ul className="grid divide-y divide-line border-b border-line sm:grid-cols-2 sm:gap-x-10">
                {CERTIFICATIONS.map((cert) => (
                  <li
                    key={`${cert.issuer}-${cert.name}`}
                    className="flex items-baseline justify-between gap-4 py-4"
                  >
                    <span
                      className={`text-sm font-medium ${
                        cert.featured ? 'font-serif text-lg italic text-gold' : 'text-ink'
                      }`}
                    >
                      {cert.name}
                    </span>
                    <span className="shrink-0 font-mono text-[10.5px] uppercase tracking-[0.08em] text-subtle">
                      {cert.issuer}
                      {cert.year ? ` ’${cert.year.slice(2)}` : ''}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
