'use client'

import { useEffect, useMemo, useState, type ReactNode } from 'react'
import Link from 'next/link'
import type { BannerProps } from '../types/type'
import { urlFor } from '../sanity/lib/image'
import ButtonLink from './ui/ButtonLink'

/*
 * Homepage hero — "code editor".
 * Left: avatar + status, name, typed role, intro, buttons, key numbers.
 * Right: an editor window where a short Liquid snippet about Umar types itself out.
 */

// Syntax colours (GitHub dark)
const C = {
  tag: 'text-[#7d8590]', // {% %}
  kw: 'text-[#ff7b72]', // liquid / assign / if / render
  var: 'text-[#79c0ff]', // variable names
  str: 'text-[#a5d6ff]', // "strings"
  op: 'text-[#e6edf3]', // = ==
  plain: 'text-[#e6edf3]',
}

type Token = [text: string, color: string]

/** Counts a value like "6+", "100+" or "5.0" up from zero once, keeping its suffix and decimals. */
function CountUp({ value, delay = 0 }: { value: string; delay?: number }) {
  const match = value.match(/^(\d+(?:\.\d+)?)(.*)$/)
  const target = match ? parseFloat(match[1]) : 0
  const decimals = match?.[1].split('.')[1]?.length ?? 0
  const suffix = match?.[2] ?? ''
  const [shown, setShown] = useState(value)

  useEffect(() => {
    if (!match || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    let startAt = 0
    const duration = 1400
    const tick = (now: number) => {
      if (!startAt) startAt = now + delay
      const t = Math.min(Math.max((now - startAt) / duration, 0), 1)
      const eased = 1 - Math.pow(1 - t, 3)
      setShown(`${(target * eased).toFixed(decimals)}${suffix}`)
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  return <span className="tabular-nums">{shown}</span>
}

export default function Banner({
  title = 'Umar Farooq',
  headingLines,
  description = 'I believe that collaboration and creativity are the essence of progress. And I am dedicated to bringing a fresh perspective to every project undertake.',
  primaryCta,
  cvButton,
  image,
  experience,
  projectCount,
  storesBuilt,
  rating,
}: BannerProps) {
  const lines = useMemo(() => headingLines?.filter(Boolean) ?? [], [headingLines])

  // ---- Typewriter for the role under the name ----
  const [lineIndex, setLineIndex] = useState(0)
  const [visibleLength, setVisibleLength] = useState(0)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    if (!lines.length) return
    const currentLine = lines[lineIndex % lines.length]
    const isComplete = visibleLength === currentLine.length
    const delay = isComplete && !isDeleting ? 1800 : isDeleting ? 45 : 85
    const timer = window.setTimeout(() => {
      if (!isDeleting && !isComplete) setVisibleLength((l) => l + 1)
      else if (!isDeleting && isComplete) setIsDeleting(true)
      else if (isDeleting && visibleLength > 0) setVisibleLength((l) => l - 1)
      else {
        setIsDeleting(false)
        setLineIndex((i) => (i + 1) % lines.length)
      }
    }, delay)
    return () => window.clearTimeout(timer)
  }, [isDeleting, lineIndex, lines, visibleLength])

  const role = lines.length ? lines[lineIndex % lines.length].slice(0, visibleLength) : ''

  // ---- Numbers ----
  const years = experience ? experience.replace(/^0/, '') : '6+'
  // Banner → Stores Built (e.g. "100+"); falls back to the Proof of Work count
  const stores = storesBuilt || (projectCount ? String(projectCount) : '')

  // ---- The code in the editor: one {% liquid %} block, values aligned ----
  const code: Token[][] = useMemo(() => {
    const vars: [string, string][] = [
      ['developer', `"${title}"`],
      ['role', `"${lines[0] ?? 'Shopify Developer'}"`],
      ['experience', `"${years} years"`],
      ...(stores ? ([['stores_built', `"${stores}"`]] as [string, string][]) : []),
      ['stack', '"Liquid · JavaScript · React · Next.js"'],
      ['status', '"available"'],
    ]
    const pad = Math.max(...vars.map(([n]) => n.length))
    return [
      [['{%- ', C.tag], ['liquid', C.kw]],
      ...vars.map(([name, value]): Token[] => [
        ['  assign ', C.kw],
        [name.padEnd(pad), C.var],
        [' = ', C.op],
        [value, C.str],
      ]),
      [['-%}', C.tag]],
      [],
      [['{% ', C.tag], ['if ', C.kw], ['status', C.var], [' == ', C.op], ['"available"', C.str], [' %}', C.tag]],
      [['  {% ', C.tag], ['render ', C.kw], ["'hire-me'", C.str], [', ', C.op], ['cta', C.var], [': ', C.op], ['"Let\'s build your store"', C.str], [' %}', C.tag]],
      [['{% ', C.tag], ['endif', C.kw], [' %}', C.tag]],
    ]
  }, [title, lines, years, stores])
  const totalChars = useMemo(() => code.reduce((n, line) => n + line.reduce((m, [t]) => m + t.length, 0) + 1, 0), [code])

  // Type the code out once; reduced-motion users get it in one step
  const [typed, setTyped] = useState(0)
  useEffect(() => {
    const step = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? totalChars : 2
    let timer: number | undefined
    const start = window.setTimeout(() => {
      timer = window.setInterval(() => {
        setTyped((n) => {
          if (n >= totalChars) {
            window.clearInterval(timer)
            return n
          }
          return n + step
        })
      }, 22)
    }, 500)
    return () => {
      window.clearTimeout(start)
      window.clearInterval(timer)
    }
  }, [totalChars])

  // Render tokens up to the number of typed characters
  let budget = typed
  let cursorLine = -1
  const rendered = code.map((line, li) => {
    const parts: ReactNode[] = []
    for (const [ti, [text, color]] of line.entries()) {
      if (budget <= 0) break
      const shown = text.slice(0, budget)
      budget -= shown.length
      parts.push(
        <span key={ti} className={color}>
          {shown}
        </span>
      )
    }
    if (budget > 0) budget -= 1 // the newline
    else if (cursorLine === -1) cursorLine = li
    return parts
  })
  const done = typed >= totalChars
  if (done) cursorLine = code.length - 1

  const safePrimaryCta = primaryCta?.href && primaryCta?.label ? primaryCta : { label: "Let's Talk", href: '/hire-me' }
  const cvFileUrl = cvButton?.fileUrl
  const cvLabel = cvButton?.label || 'View CV'

  const facts = [
    { value: years, label: 'Years experience', href: '/whos-umar' },
    stores ? { value: stores, label: 'Stores built', href: '/proof-of-work' } : null,
    rating ? { value: rating.toFixed(1), label: 'Client rating', href: '/client-stories', star: true } : null,
  ].filter(Boolean) as { value: string; label: string; href: string; star?: boolean }[]

  // Staggered entrance: each block fades up a little after the previous one
  const enter = (i: number) => ({ className: 'hero-in', style: { animationDelay: `${120 + i * 110}ms` } })

  return (
    <section className="grid-lines relative overflow-hidden bg-white">
      {/* very soft light behind the editor */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 right-0 h-full w-1/2 bg-[radial-gradient(ellipse_at_70%_40%,rgba(0,0,0,0.045),transparent_65%)]"
      />

      <div className="relative mx-auto grid max-w-350 items-center gap-12 px-4 pt-12 pb-16 md:pt-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-14 lg:pb-24 xl:gap-20">
        {/* ===== Text ===== */}
        <div className="min-w-0">
          <div {...enter(0)}>
          <div className="flex items-center gap-3">
            {image ? (
              <img
                src={urlFor(image).width(120).height(120).auto('format').url()}
                alt={title}
                width={44}
                height={44}
                fetchPriority="high"
                className="h-11 w-11 shrink-0 rounded-full object-cover object-[70%_top] ring-1 ring-black/10"
              />
            ) : null}
            <div className="leading-tight">
              <p className="text-sm font-semibold text-black">Shopify &amp; WordPress Developer</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs font-medium text-black/55">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22c55e] opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-[#22c55e]" />
                </span>
                Available for new projects
              </p>
            </div>
          </div>
          </div>

          <h1 className="mt-8 font-bold tracking-tight text-(--primary)">
            <span {...enter(1)}>
              <span className="block text-[11.5vw] leading-[0.95] whitespace-nowrap sm:text-7xl lg:text-[64px] xl:text-[84px]">{title}</span>
            </span>
            {lines.length ? (
              <span {...enter(2)}>
              <span className="mt-4 flex min-h-[1.2em] items-center text-3xl leading-tight font-bold whitespace-nowrap sm:text-4xl xl:text-[44px]">
                <span aria-hidden="true" className="text-transparent" style={{ WebkitTextStroke: '1.3px #0f0e0e' }}>{role}</span>
                <span className="ml-2 inline-block h-[0.8em] w-0.75 animate-pulse bg-(--primary)" aria-hidden="true" />
                <span className="sr-only">{lines.join(', ')}</span>
              </span>
              </span>
            ) : null}
          </h1>

          <p {...enter(3)}>
            <span className="section-description mt-7 block max-w-xl text-black/70">{description}</span>
          </p>

          <div {...enter(4)}>
          <div className="mt-9 flex flex-wrap items-start gap-4">
            <ButtonLink href={safePrimaryCta.href} variant="primary">
              {safePrimaryCta.label}
            </ButtonLink>
            {cvFileUrl ? (
              <ButtonLink href={cvFileUrl} variant="outline" newTab>
                {cvLabel}
              </ButtonLink>
            ) : null}
          </div>
          </div>

          {/* Key numbers (count up on load) */}
          {facts.length ? (
            <div {...enter(5)}>
            <div className="mt-12 flex max-w-xl divide-x divide-black/10 border-t border-black/10 pt-6">
              {facts.map((f, i) => (
                <Link key={f.label} href={f.href} className={`group/fact min-w-0 flex-1 ${i === 0 ? 'pr-4' : 'px-4'}`}>
                  <span className="flex items-center gap-1 text-2xl font-bold tracking-tight text-black sm:text-3xl">
                    <CountUp value={f.value} delay={700 + i * 120} />
                    {f.star ? (
                      <svg className="h-4 w-4 text-[#ff5722]" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.948a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.374 2.453a1 1 0 00-.364 1.118l1.287 3.947c.3.921-.755 1.688-1.538 1.118l-3.375-2.453a1 1 0 00-1.175 0l-3.374 2.453c-.782.57-1.838-.197-1.538-1.118l1.287-3.947a1 1 0 00-.364-1.118L2.39 9.375c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.948z" />
                      </svg>
                    ) : null}
                  </span>
                  <span className="mt-1 block text-xs font-medium text-black/50 transition-colors group-hover/fact:text-black">{f.label}</span>
                </Link>
              ))}
            </div>
            </div>
          ) : null}
        </div>

        {/* ===== Code editor (fades in, then floats gently) ===== */}
        <div className="hero-in min-w-0" style={{ animationDelay: '300ms' }}>
          <div className="hero-float">
          <div className="overflow-hidden rounded-tl-none rounded-tr-[24px] rounded-bl-[24px] rounded-br-none bg-[#0d1117] shadow-[0_1px_0_rgba(255,255,255,0.06)_inset,0_30px_80px_-20px_rgba(0,0,0,0.45),0_0_0_1px_rgba(0,0,0,0.9)]">
            {/* Title bar */}
            <div className="relative flex items-center border-b border-white/[0.07] bg-[#161b22] px-4 py-3">
              <span className="flex gap-2" aria-hidden="true">
                <span className="h-3 w-3 rounded-full bg-[#ff5f57]" />
                <span className="h-3 w-3 rounded-full bg-[#febc2e]" />
                <span className="h-3 w-3 rounded-full bg-[#28c840]" />
              </span>
              <span className="absolute left-1/2 -translate-x-1/2 font-mono text-xs text-[#7d8590]">
                snippets/<span className="text-[#e6edf3]">umar.liquid</span>
              </span>
            </div>

            {/* Code */}
            <pre
              className="overflow-x-auto py-6 font-mono text-[12px] leading-[1.95] sm:text-[13.5px]"
              aria-label={`${title}, ${lines[0] ?? 'Shopify Developer'}, ${years} years experience${stores ? `, ${stores} stores built` : ''}, available for work`}
            >
              {rendered.map((parts, li) => (
                <div key={li} className="flex min-h-[1.95em] pr-6">
                  <span className="w-12 shrink-0 pr-5 text-right text-[#3d444d] select-none">{li + 1}</span>
                  <code className="whitespace-pre">
                    {parts}
                    {li === cursorLine ? (
                      <span className="ml-px inline-block h-[1.1em] w-[2px] translate-y-[0.2em] animate-pulse bg-[#e6edf3]" aria-hidden="true" />
                    ) : null}
                  </code>
                </div>
              ))}
            </pre>

            {/* Status bar */}
            <div className="flex items-center justify-between gap-4 border-t border-white/[0.07] bg-[#161b22] px-4 py-2 font-mono text-[11px] text-[#7d8590]">
              <span className="flex items-center gap-2">
                <span className={`h-2 w-2 rounded-full ${done ? 'bg-[#28c840]' : 'bg-[#febc2e]'}`} aria-hidden="true" />
                {done ? 'Saved' : 'Editing…'}
              </span>
              <Link href="/proof-of-work" className="text-[#79c0ff] hover:underline">
                view projects →
              </Link>
            </div>
          </div>
          </div>
        </div>
      </div>
    </section>
  )
}
