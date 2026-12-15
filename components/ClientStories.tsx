"use client"

import { useRef, useState } from 'react'
import type { TestimonialProps } from '@/types/type'
import { VideoCard } from './TestimonialSection'
import ButtonLink from './ui/ButtonLink'

const pad = (n: number) => String(n).padStart(2, '0')

/** Client Stories page: every client video in a grid, in the site's dark style. */
export default function ClientStories({ data }: { data?: TestimonialProps | null }) {
  const [activeKey, setActiveKey] = useState<string | null>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  const videos = (data?.videos ?? []).filter((v) => v?.url)
  const rating = data?.rating ?? 5

  // Only one video plays with sound at a time: starting one stops the others
  const activate = (key: string) => (video: HTMLVideoElement) => {
    gridRef.current?.querySelectorAll('video').forEach((v) => {
      if (v === video) return
      v.pause()
      v.muted = true
      v.currentTime = 0.1
    })
    setActiveKey(key)
  }

  return (
    <>
      <section className="bg-[#0a0a0a] pt-16 pb-20 text-white md:pt-24 md:pb-28">
        <div className="mx-auto max-w-350 px-4">
          {/* Intro */}
          <div className="mb-14 grid items-end gap-10 md:mb-20 lg:grid-cols-[minmax(0,1fr)_auto]">
            <div>
              <div className="mb-5 flex items-center gap-4">
                <span className="block h-0.5 w-14 bg-white" />
                <p className="text-base font-semibold text-white md:text-lg">Client Stories</p>
              </div>
              <h1 className="text-5xl font-bold tracking-tight text-white md:text-6xl lg:text-7xl">
                Hear It From My Clients
              </h1>
              <p className="section-description mt-6 max-w-2xl text-white/60">
                Real store owners talking about working with me — in their own words, on camera. Press play to hear
                what it&apos;s like to build a Shopify store together.
              </p>
            </div>

            <div className="relative w-full overflow-hidden rounded-tl-none rounded-tr-2xl rounded-bl-2xl rounded-br-none border border-white/10 bg-white/3 p-6 sm:w-80 md:p-8">
              <span className="inline-flex rounded-tl-none rounded-tr-md rounded-bl-md rounded-br-none border border-white/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">
                Video Reviews
              </span>
              <p
                className="mt-6 text-8xl leading-none font-bold tracking-tighter text-transparent"
                style={{ WebkitTextStroke: '1.5px rgba(255,255,255,0.6)' }}
              >
                {pad(videos.length)}
              </p>
              <div className="mt-4 flex items-center gap-2">
                <span className="text-sm font-semibold text-white">{rating.toFixed(1)}</span>
                <span className="flex gap-1" aria-label={`Rated ${rating} out of 5`}>
                  {[...Array(5)].map((_, i) => (
                    <svg key={i} className="h-4 w-4 text-[#ff5722]" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.948a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.374 2.453a1 1 0 00-.364 1.118l1.287 3.947c.3.921-.755 1.688-1.538 1.118l-3.375-2.453a1 1 0 00-1.175 0l-3.374 2.453c-.782.57-1.838-.197-1.538-1.118l1.287-3.947a1 1 0 00-.364-1.118L2.39 9.375c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.948z" />
                    </svg>
                  ))}
                </span>
              </div>
            </div>
          </div>

          {/* All videos */}
          {videos.length ? (
            <div ref={gridRef} className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4 lg:gap-8 xl:gap-6">
              {videos.map((item, index) => {
                const key = item._key ?? `${item.url}-${index}`
                return (
                  <VideoCard
                    key={key}
                    item={item}
                    index={index}
                    active={activeKey === key}
                    dimmed={activeKey !== null && activeKey !== key}
                    onActivate={activate(key)}
                    onDeactivate={() => setActiveKey((k) => (k === key ? null : k))}
                  />
                )
              })}
            </div>
          ) : (
            <p className="section-description text-white/60">Client videos are coming soon.</p>
          )}
        </div>
      </section>

      {/* Call to action */}
      <section className="border-t border-white/10 bg-[#0a0a0a] py-16 text-white md:py-24">
        <div className="mx-auto flex max-w-350 flex-col items-start justify-between gap-8 px-4 md:flex-row md:items-end">
          <div>
            <div className="mb-5 flex items-center gap-4">
              <span className="block h-0.5 w-14 bg-white" />
              <p className="text-base font-semibold text-white md:text-lg">Your Story Next</p>
            </div>
            <h2 className="text-4xl font-bold tracking-tight text-white md:text-5xl">Ready to build your store?</h2>
          </div>
          <ButtonLink href="/hire-me" variant="light">
            Hire Me
          </ButtonLink>
        </div>
      </section>
    </>
  )
}
