'use client'

import { useState, useRef, useEffect, useMemo } from 'react'
import { motion, AnimatePresence } from 'motion/react'

// Text animation component with various animation types
function AnimatedText({
  children, delay = 0, duration = 0.3, className, segmentClassName,
  as: Tag = 'p', startOnView = true, once = true, by = 'word', animation = 'fadeIn', ...props
}) {
  const ref = useRef(null)
  const inView = true
  const segments = by === 'character' ? children.split('') : by === 'word' ? children.split(' ') : [children]
  
  const variants = {
    fadeIn: { hidden: { opacity: 0 }, show: { opacity: 1, transition: { duration } } },
    slideRight: { hidden: { x: 20, opacity: 0 }, show: { x: 0, opacity: 1, transition: { duration } } },
    slideUp: { hidden: { y: 20, opacity: 0 }, show: { y: 0, opacity: 1, transition: { duration } } },
    blurIn: { hidden: { opacity: 0, filter: 'blur(10px)' }, show: { opacity: 1, filter: 'blur(0px)', transition: { duration } } },
  }
  const selectedVariant = variants[animation] || variants.fadeIn
  const MotionTag = motion.create(Tag)

  return (
    <AnimatePresence mode="popLayout">
      <MotionTag
        ref={ref}
        initial="hidden"
        animate={inView ? 'show' : 'hidden'}
        variants={{
          hidden: { opacity: 0 },
          show: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: delay } },
          exit: { opacity: 0, transition: { staggerChildren: 0.05, staggerDirection: -1 } },
        }}
        {...props}
      >
        {segments.map((seg, i) => (
          <motion.span key={`${by}-${i}`} variants={selectedVariant} className="inline-block">
            {seg}{by === 'word' && i < segments.length - 1 && <span>&nbsp;</span>}
          </motion.span>
        ))}
      </MotionTag>
    </AnimatePresence>
  )
}
