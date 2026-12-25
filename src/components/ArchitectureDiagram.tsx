import { motion } from 'framer-motion'
import type { ArchitectureKind } from '../data/portfolio'
import { EDITORIAL_EASE } from './motion'

interface ArchitectureDiagramProps {
  kind: ArchitectureKind
  compact?: boolean
  animateDraw?: boolean
}

const lineAnim = (delay: number, active: boolean) =>
  active
    ? {
        initial: { pathLength: 0, opacity: 0 },
        whileInView: { pathLength: 1, opacity: 1 },
        viewport: { once: true, amount: 0.35 },
        transition: { duration: 0.75, delay, ease: EDITORIAL_EASE },
      }
    : {}

export function ArchitectureDiagram({
  kind,
  compact = false,
  animateDraw = true,
}: ArchitectureDiagramProps) {
  if (kind === 'none') return null

  const sizeClass = compact ? 'h-40 sm:h-48' : 'h-48 sm:h-60'

  if (kind === 'rag') {
    return (
      <svg
        viewBox="0 0 640 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full ${sizeClass}`}
        role="img"
        aria-label="Draftsman schematic of the RAG Chatbot pipeline: documents chunked and embedded into Neon PostgreSQL vector store, matched against user queries, and routed to Gemini or OpenAI for grounded responses"
      >
        <rect width="640" height="220" fill="var(--bg-surface-elevated)" />
        <rect x="0.5" y="0.5" width="639" height="219" stroke="var(--border-strong)" />

        {/* Subtle corner registration marks (editorial print feel) */}
        <path d="M12 20 V12 H20 M620 12 H628 V20 M12 200 V208 H20 M620 208 H628 V200" stroke="var(--text-tertiary)" strokeWidth="0.9" opacity="0.55" />

        {/* Self-drawing ink connector paths */}
        <motion.path d="M118 72 H152" stroke="var(--text-primary)" strokeWidth="1.2" {...lineAnim(0.1, animateDraw)} />
        <motion.path d="M256 72 H290" stroke="var(--accent-primary)" strokeWidth="1.4" {...lineAnim(0.22, animateDraw)} />
        <motion.path d="M396 72 H430" stroke="var(--accent-primary)" strokeWidth="1.4" {...lineAnim(0.35, animateDraw)} />
        <motion.path d="M198 144 H290" stroke="var(--text-tertiary)" strokeWidth="1.1" strokeDasharray="3 3" {...lineAnim(0.3, animateDraw)} />
        <motion.path d="M343 98 V120" stroke="var(--accent-primary)" strokeWidth="1.4" {...lineAnim(0.42, animateDraw)} />
        <motion.path d="M396 144 H430" stroke="var(--accent-primary)" strokeWidth="1.4" {...lineAnim(0.52, animateDraw)} />
        <motion.path d="M532 108 H558" stroke="var(--accent-primary)" strokeWidth="1.5" {...lineAnim(0.64, animateDraw)} />
        {/* Live flowing signal pulses */}
        <path d="M118 72 H430" stroke="var(--accent-primary)" strokeWidth="2.2" className="flow-pulse" opacity="0.65" />
        <path d="M396 144 H430 M532 108 H558" stroke="var(--accent-primary)" strokeWidth="2.2" className="flow-pulse" opacity="0.7" />
        <polygon points="556,104 564,108 556,112" fill="var(--accent-primary)" />

        {/* Boxes — crisp zero-radius architectural print rectangles */}
        <rect x="24" y="48" width="94" height="48" fill="var(--bg-surface)" stroke="var(--border-strong)" />
        <text x="71" y="69" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="9.5" fontWeight="500" fill="var(--text-primary)">SOURCE</text>
        <text x="71" y="84" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="8" fill="var(--text-secondary)">PDF / TXT</text>

        <rect x="152" y="48" width="104" height="48" fill="var(--bg-surface)" stroke="var(--border-strong)" />
        <text x="204" y="69" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="9.5" fontWeight="500" fill="var(--text-primary)">CHUNKING</text>
        <text x="204" y="84" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="8" fill="var(--text-secondary)">Overlap Split</text>

        <rect x="290" y="48" width="106" height="48" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="1.2" />
        <text x="343" y="69" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="9.5" fontWeight="600" fill="var(--accent-primary)">EMBEDDINGS</text>
        <text x="343" y="84" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="8" fill="var(--text-secondary)">Vector Encode</text>

        <rect x="94" y="120" width="104" height="48" fill="var(--bg-surface)" stroke="var(--border-strong)" />
        <text x="146" y="141" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="9.5" fontWeight="500" fill="var(--text-primary)">QUERY</text>
        <text x="146" y="156" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="8" fill="var(--text-secondary)">User Prompt</text>

        <rect x="290" y="120" width="106" height="48" fill="var(--accent-soft)" stroke="var(--accent-primary)" strokeWidth="1.3" />
        <text x="343" y="141" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="9.5" fontWeight="600" fill="var(--accent-primary)">NEON PG</text>
        <text x="343" y="156" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="8" fill="var(--text-primary)">Top-K Vector</text>

        <rect x="430" y="62" width="102" height="92" fill="var(--bg-surface)" stroke="var(--text-primary)" strokeWidth="1.15" />
        <text x="481" y="87" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="9" fontWeight="600" fill="var(--text-primary)">ROUTER</text>
        <line x1="444" y1="95" x2="518" y2="95" stroke="var(--border-strong)" />
        <text x="481" y="114" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="8.5" fill="var(--text-secondary)">Gemini API</text>
        <text x="481" y="133" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="8.5" fill="var(--text-secondary)">OpenAI API</text>

        <rect x="564" y="84" width="54" height="48" fill="var(--accent-primary)" />
        <text x="591" y="106" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="8.5" fontWeight="600" fill="var(--bg-canvas)">REPLY</text>
        <text x="591" y="119" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="7" fill="var(--bg-canvas)" opacity="0.85">Cited</text>

        <text x="24" y="196" fontFamily="Geist Mono Variable, monospace" fontSize="8" letterSpacing="1" fill="var(--text-tertiary)">FIG. 01A — RETRIEVAL-AUGMENTED GENERATION PIPELINE</text>
        <text x="616" y="196" textAnchor="end" fontFamily="Geist Mono Variable, monospace" fontSize="8" fill="var(--text-tertiary)">PYTHON · NEON</text>
      </svg>
    )
  }

  if (kind === 'rbac') {
    return (
      <svg
        viewBox="0 0 640 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`w-full ${sizeClass}`}
        role="img"
        aria-label="Draftsman schematic of Employee Task Manager RBAC system separating Admin, Manager, and Employee tiers behind JWT middleware, Express REST APIs, MongoDB, and Postman test suites"
      >
        <rect width="640" height="220" fill="var(--bg-surface-elevated)" />
        <rect x="0.5" y="0.5" width="639" height="219" stroke="var(--border-strong)" />
        <path d="M12 20 V12 H20 M620 12 H628 V20 M12 200 V208 H20 M620 208 H628 V200" stroke="var(--text-tertiary)" strokeWidth="0.9" opacity="0.55" />

        <motion.path d="M124 52 H164 V98 H192" stroke="var(--text-primary)" strokeWidth="1.2" {...lineAnim(0.1, animateDraw)} />
        <motion.path d="M124 98 H192" stroke="var(--accent-primary)" strokeWidth="1.5" {...lineAnim(0.22, animateDraw)} />
        <motion.path d="M124 144 H164 V98 H192" stroke="var(--text-primary)" strokeWidth="1.2" {...lineAnim(0.16, animateDraw)} />
        <motion.path d="M316 98 H356" stroke="var(--accent-primary)" strokeWidth="1.4" {...lineAnim(0.38, animateDraw)} />
        <motion.path d="M480 98 H514" stroke="var(--text-primary)" strokeWidth="1.3" {...lineAnim(0.52, animateDraw)} />
        <path d="M124 98 H514" stroke="var(--accent-primary)" strokeWidth="2.2" className="flow-pulse" opacity="0.55" />

        <rect x="24" y="36" width="100" height="32" fill="var(--gold-soft)" stroke="var(--gold-border)" />
        <text x="74" y="55" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="9" fontWeight="600" fill="var(--gold-primary)">ADMIN</text>

        <rect x="24" y="82" width="100" height="32" fill="var(--accent-soft)" stroke="var(--accent-primary)" />
        <text x="74" y="101" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="9" fontWeight="600" fill="var(--accent-primary)">MANAGER</text>

        <rect x="24" y="128" width="100" height="32" fill="var(--bg-surface)" stroke="var(--border-strong)" />
        <text x="74" y="147" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="9" fontWeight="500" fill="var(--text-primary)">EMPLOYEE</text>

        <rect x="192" y="54" width="124" height="88" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="1.3" />
        <text x="254" y="82" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="9.5" fontWeight="600" fill="var(--accent-primary)">JWT + RBAC</text>
        <text x="254" y="99" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="8" fill="var(--text-secondary)">Auth Middleware</text>
        <line x1="210" y1="112" x2="298" y2="112" stroke="var(--border-hairline)" />
        <text x="254" y="127" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="7.8" fill="var(--text-tertiary)">Least Privilege</text>

        <rect x="356" y="54" width="124" height="88" fill="var(--bg-surface)" stroke="var(--border-strong)" />
        <text x="418" y="82" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="9.5" fontWeight="600" fill="var(--text-primary)">EXPRESS API</text>
        <text x="418" y="99" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="8" fill="var(--text-secondary)">Assign · Status</text>
        <text x="418" y="116" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="8" fill="var(--text-secondary)">Next.js Client</text>

        <rect x="514" y="64" width="102" height="68" fill="var(--bg-surface)" stroke="var(--text-primary)" strokeWidth="1.1" />
        <text x="565" y="95" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="9.5" fontWeight="600" fill="var(--text-primary)">MONGODB</text>
        <text x="565" y="111" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="8" fill="var(--text-secondary)">Tasks &amp; Roles</text>

        <rect x="192" y="156" width="288" height="22" fill="var(--bg-surface)" stroke="var(--border-hairline)" />
        <text x="336" y="170" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="7.8" fill="var(--text-secondary)">POSTMAN QA // BOUNDARIES · EDGE CASES · DATA INTEGRITY</text>

        <text x="24" y="198" fontFamily="Geist Mono Variable, monospace" fontSize="8" letterSpacing="1" fill="var(--text-tertiary)">FIG. 02A — ROLE-BASED AUTHORIZATION ARCHITECTURE</text>
        <text x="616" y="198" textAnchor="end" fontFamily="Geist Mono Variable, monospace" fontSize="8" fill="var(--text-tertiary)">NEXT.JS · JWT</text>
      </svg>
    )
  }

  return (
    <svg
      viewBox="0 0 640 220"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`w-full ${sizeClass}`}
      role="img"
      aria-label="Draftsman schematic of Smart Parking Management System linking IoT slot sensors, Express booking state machine, Razorpay payment flow, MongoDB, and React live interface"
    >
      <rect width="640" height="220" fill="var(--bg-surface-elevated)" />
      <rect x="0.5" y="0.5" width="639" height="219" stroke="var(--border-strong)" />
      <path d="M12 20 V12 H20 M620 12 H628 V20 M12 200 V208 H20 M620 208 H628 V200" stroke="var(--text-tertiary)" strokeWidth="0.9" opacity="0.55" />

      <motion.path d="M150 98 H192" stroke="var(--accent-primary)" strokeWidth="1.5" {...lineAnim(0.15, animateDraw)} />
      <motion.path d="M326 98 H366" stroke="var(--accent-primary)" strokeWidth="1.5" {...lineAnim(0.32, animateDraw)} />
      <motion.path d="M482 74 H518" stroke="var(--text-primary)" strokeWidth="1.2" {...lineAnim(0.46, animateDraw)} />
      <motion.path d="M482 124 H518" stroke="var(--text-tertiary)" strokeWidth="1.1" strokeDasharray="3 3" {...lineAnim(0.56, animateDraw)} />
      <path d="M150 98 H366" stroke="var(--accent-primary)" strokeWidth="2.2" className="flow-pulse" opacity="0.65" />

      {/* Bay Plan */}
      <rect x="24" y="42" width="126" height="114" fill="var(--bg-surface)" stroke="var(--border-strong)" />
      <text x="87" y="61" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="8.5" fontWeight="600" fill="var(--text-primary)">LOT BAY MAP</text>
      <rect x="38" y="72" width="28" height="26" fill="var(--accent-soft)" stroke="var(--accent-primary)" />
      <text x="52" y="88" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="7.5" fill="var(--accent-primary)">A1</text>
      <rect x="73" y="72" width="28" height="26" fill="var(--bg-surface-subtle)" stroke="var(--border-hairline)" />
      <text x="87" y="88" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="7.5" fill="var(--text-tertiary)">A2</text>
      <rect x="108" y="72" width="28" height="26" fill="var(--accent-soft)" stroke="var(--accent-primary)" />
      <text x="122" y="88" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="7.5" fill="var(--accent-primary)">A3</text>
      <rect x="38" y="106" width="28" height="26" fill="var(--bg-surface-subtle)" stroke="var(--border-hairline)" />
      <text x="52" y="122" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="7.5" fill="var(--text-tertiary)">B1</text>
      <rect x="73" y="106" width="28" height="26" fill="var(--accent-soft)" stroke="var(--accent-primary)" />
      <text x="87" y="122" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="7.5" fill="var(--accent-primary)">B2</text>
      <rect x="108" y="106" width="28" height="26" fill="var(--gold-soft)" stroke="var(--gold-border)" />
      <text x="122" y="122" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="7.5" fill="var(--gold-primary)">B3</text>
      <text x="87" y="147" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="7" fill="var(--text-tertiary)">CAR &amp; BIKE SLOTS</text>

      <rect x="192" y="54" width="134" height="88" fill="var(--bg-surface)" stroke="var(--accent-primary)" strokeWidth="1.3" />
      <text x="259" y="84" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="9.5" fontWeight="600" fill="var(--accent-primary)">BOOKING API</text>
      <text x="259" y="101" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="8" fill="var(--text-secondary)">Node · Express</text>
      <text x="259" y="117" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="7.5" fill="var(--text-tertiary)">State Locks &amp; Auth</text>

      <rect x="366" y="52" width="116" height="44" fill="var(--gold-soft)" stroke="var(--gold-border)" />
      <text x="424" y="72" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="9" fontWeight="600" fill="var(--gold-primary)">RAZORPAY</text>
      <text x="424" y="86" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="7.5" fill="var(--text-secondary)">Checkout Verify</text>

      <rect x="366" y="104" width="116" height="44" fill="var(--bg-surface)" stroke="var(--border-strong)" />
      <text x="424" y="124" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="9" fontWeight="600" fill="var(--text-primary)">MONGODB</text>
      <text x="424" y="138" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="7.5" fill="var(--text-secondary)">Mongoose ODM</text>

      <rect x="518" y="64" width="98" height="72" fill="var(--accent-primary)" />
      <text x="567" y="96" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="9" fontWeight="600" fill="var(--bg-canvas)">REACT UI</text>
      <text x="567" y="112" textAnchor="middle" fontFamily="Geist Mono Variable, monospace" fontSize="7.5" fill="var(--bg-canvas)" opacity="0.88">Live Reserve</text>

      <text x="24" y="198" fontFamily="Geist Mono Variable, monospace" fontSize="8" letterSpacing="1" fill="var(--text-tertiary)">FIG. 03A — IOT SLOT AVAILABILITY &amp; BOOKING FLOW</text>
      <text x="616" y="198" textAnchor="end" fontFamily="Geist Mono Variable, monospace" fontSize="8" fill="var(--text-tertiary)">MERN · IOT</text>
    </svg>
  )
}
