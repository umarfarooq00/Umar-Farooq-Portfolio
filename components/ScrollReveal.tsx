'use client'

import { useEffect } from 'react'

/*
 * Site-wide scroll reveal.
 * On each page it finds the content blocks inside every <section> (headings, text, grids) and
 * fades them up gently as they scroll into view. Cards inside grids come in one after another.
 *
 * It only uses data attributes (not classes), so React never overwrites them, and nothing is
 * hidden until this script runs — without JavaScript the page simply shows everything.
 * Skipped: the homepage hero (it has its own entrance), sliders, and reduced-motion users.
 */
export default function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const main = document.querySelector('main')
    if (!main) return

    const targets: HTMLElement[] = []
    const add = (el: Element | null, delay = 0) => {
      if (!(el instanceof HTMLElement) || el.dataset.reveal) return
      if (el.closest('.splide, [data-no-reveal]') || el.querySelector('.hero-in')) return
      if (el.offsetHeight < 8) return
      el.dataset.reveal = ''
      el.style.setProperty('--reveal-delay', `${delay}ms`)
      targets.push(el)
    }

    main.querySelectorAll('section').forEach((section) => {
      if (section.querySelector('.hero-in')) return // homepage hero animates itself
      // The section's content container (e.g. <div class="mx-auto max-w-350 …">) or the section itself
      const containers = Array.from(section.children).filter((c) => c instanceof HTMLElement && c.offsetHeight > 0)
      const blocks = containers.length === 1 && containers[0].children.length > 0 ? Array.from(containers[0].children) : containers

      blocks.forEach((block) => {
        // Grids and lists of cards: reveal each card with a small stagger
        const isGrid = block instanceof HTMLElement && /\b(grid|flex-col)\b/.test(block.className) && block.children.length > 2
        if (isGrid) {
          Array.from(block.children).forEach((card, i) => add(card, Math.min(i, 6) * 90))
        } else {
          add(block)
        }
      })
    })

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          const el = entry.target as HTMLElement
          el.dataset.reveal = 'in'
          io.unobserve(el)
          // Once it has arrived, hand the element back to its own styles (hover transitions etc.)
          const delay = parseFloat(el.style.getPropertyValue('--reveal-delay')) || 0
          window.setTimeout(() => {
            delete el.dataset.reveal
            el.style.removeProperty('--reveal-delay')
          }, 1000 + delay)
        })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    )
    targets.forEach((el) => io.observe(el))

    return () => io.disconnect()
  }, [])

  return null
}
