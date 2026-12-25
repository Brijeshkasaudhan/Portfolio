import { type ReactNode, useRef } from 'react'
import { motion, useMotionValue, useSpring } from 'framer-motion'
import { EDITORIAL_EASE } from './motion'

interface MagneticProps {
  children: ReactNode
  strength?: number
  className?: string
}

/**
 * Subtle tactile magnetic drift for key interactive triggers.
 * Respects hover capability & reduced-motion automatically via CSS/pointer checks.
 */
export function Magnetic({ children, strength = 0.24, className = '' }: MagneticProps) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 320, damping: 24, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 320, damping: 24, mass: 0.4 })

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || !ref.current) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const rect = ref.current.getBoundingClientRect()
    const dx = e.clientX - (rect.left + rect.width / 2)
    const dy = e.clientY - (rect.top + rect.height / 2)
    x.set(dx * strength)
    y.set(dy * strength)
  }

  const handleLeave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      ref={ref}
      style={{ x: sx, y: sy }}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  )
}

interface MaskRevealProps {
  children: ReactNode
  delay?: number
  className?: string
  as?: 'div' | 'span'
}

/**
 * Masked baseline typographic reveal — reminiscent of Swiss cinema title cards.
 */
export function MaskReveal({ children, delay = 0, className = '', as = 'div' }: MaskRevealProps) {
  const Comp = as === 'span' ? motion.span : motion.div
  const innerClass = as === 'span' ? 'inline-block overflow-hidden align-bottom' : 'overflow-hidden'

  return (
    <span className={`${innerClass} ${className}`}>
      <Comp
        initial={{ y: '108%', opacity: 0.01 }}
        animate={{ y: '0%', opacity: 1 }}
        transition={{ duration: 0.72, delay, ease: EDITORIAL_EASE }}
        className={as === 'span' ? 'inline-block' : 'block'}
      >
        {children}
      </Comp>
    </span>
  )
}

interface HairlineRuleProps {
  className?: string
  delay?: number
  immediate?: boolean
}

/**
 * Draws a crisp pencil rule left-to-right like ink being typeset on paper.
 */
export function HairlineRule({ className = '', delay = 0, immediate = false }: HairlineRuleProps) {
  if (immediate) {
    return (
      <motion.div
        aria-hidden="true"
        initial={{ scaleX: 0 }}
        animate={{ scaleX: 1 }}
        transition={{ duration: 0.85, delay, ease: EDITORIAL_EASE }}
        style={{ transformOrigin: '0% 50%' }}
        className={`h-px w-full bg-line-strong ${className}`}
      />
    )
  }
  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.6 }}
      transition={{ duration: 0.8, delay, ease: EDITORIAL_EASE }}
      style={{ transformOrigin: '0% 50%' }}
      className={`h-px w-full bg-line-strong ${className}`}
    />
  )
}
