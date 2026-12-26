import { motion } from 'framer-motion'
import { EDITORIAL_EASE } from './motion'

const ITEMS = [
  'Generative AI & RAG',
  'Python · Gemini · OpenAI',
  'Neon PostgreSQL Vectors',
  'SQL & PL/SQL',
  'MERN & Next.js',
  'Cyber Security Specialisation',
  'RBAC & JWT APIs',
  'Postman QA Suites',
  'Winner · AI Odyssey, IIT Kharagpur ’25',
]

export function KineticTicker() {
  const loop = [...ITEMS, ...ITEMS]

  return (
    <div
      className="marquee-viewport border-b border-line bg-surface/65 py-4"
      aria-label="Core engineering focus ticker"
    >
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
      >
        <div className="marquee-track">
          {loop.map((item, idx) => (
            <span
              key={`${item}-${idx}`}
              className="inline-flex shrink-0 items-center whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.14em] text-muted"
            >
              <span className={item.includes('IIT Kharagpur') ? 'text-gold font-medium' : ''}>
                {item}
              </span>
              <span
                className="mx-6 inline-block h-1 w-1 rotate-45 bg-accent"
                aria-hidden="true"
              />
            </span>
          ))}
        </div>
      </motion.div>
    </div>
  )
}
