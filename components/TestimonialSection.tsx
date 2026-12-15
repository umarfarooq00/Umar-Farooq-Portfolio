"use client"

import { useEffect, useRef, useState } from 'react'
import { Splide, SplideSlide } from '@splidejs/react-splide'
import type { Splide as SplideCore } from '@splidejs/splide'
import '@splidejs/react-splide/css'
import type { TestimonialProps, TestimonialVideo } from '@/types/type'
import ButtonLink from './ui/ButtonLink'

type TestimonialSectionProps = {
  data?: TestimonialProps
}

const pad = (n: number) => String(n).padStart(2, '0')
const formatTime = (s: number) => `${Math.floor(s / 60)}:${pad(Math.floor(s % 60))}`

/**
 * One client video.
 * - Mouse hover: silent preview plays
 * - Click: plays from the start with sound and controls; only one video plays at a time
 * - Idle cards fill the frame; the playing video is shown whole (portrait or landscape)
 */
export function VideoCard({
  item,
  index,
  active,
  dimmed,
  onActivate,
  onDeactivate,
}: {
  item: TestimonialVideo
  index: number
  active: boolean
  dimmed: boolean
  onActivate: (video: HTMLVideoElement) => void
  onDeactivate: () => void
}) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const [duration, setDuration] = useState<number | null>(null)
  // Cover: the saved poster frame; without one, "#t=0.1" lets the browser show the first frame
  const poster = item.poster ? `${item.poster}?w=720&auto=format&q=80` : undefined
  const src = poster ? item.url : `${item.url}#t=0.1`

  // Duration may already be known before React attaches its event handlers
  useEffect(() => {
    const v = videoRef.current
    if (v && v.readyState >= 1 && Number.isFinite(v.duration)) setDuration(v.duration)
  }, [])

  const play = () => {
    const video = videoRef.current
    if (!video) return
    onActivate(video)
    video.currentTime = 0
    video.muted = false
    video.play().catch(() => {})
  }

  const preview = (on: boolean) => {
    const video = videoRef.current
    if (!video || active) return
    if (on) {
      video.muted = true
      video.play().catch(() => {})
    } else {
      video.pause()
      video.currentTime = 0.1
    }
  }

  return (
    <article
      className={`group relative aspect-3/4 overflow-hidden rounded-tl-none rounded-tr-3xl rounded-bl-3xl rounded-br-none border bg-[#111] transition-[opacity,border-color,box-shadow] duration-500 ${
        active ? 'border-white/70 shadow-[0_30px_90px_rgba(255,255,255,0.08)]' : 'border-white/10 hover:border-white/40'
      } ${dimmed ? 'opacity-50' : 'opacity-100'}`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && preview(true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && preview(false)}
    >
      <video
        ref={videoRef}
        src={src}
        poster={poster}
        preload="metadata"
        playsInline
        muted
        loop={!active}
        controls={active}
        onLoadedMetadata={(e) => {
          const v = e.currentTarget
          if (Number.isFinite(v.duration)) setDuration(v.duration)
        }}
        onPause={() => active && onDeactivate()}
        onEnded={() => onDeactivate()}
        className={`absolute inset-0 h-full w-full transition-transform duration-700 ease-out ${
          active ? 'bg-black object-contain' : 'object-cover group-hover:scale-[1.03]'
        }`}
      />

      {!active ? (
        <button
          type="button"
          onClick={play}
          aria-label={`Play client video ${index + 1} with sound`}
          className="absolute inset-0 flex items-center justify-center bg-linear-to-t from-black/75 via-black/5 to-black/30"
        >
          {/* Top row: label + duration */}
          <span className="absolute top-4 right-4 left-4 flex items-start justify-between gap-3">
            <span className="rounded-tl-none rounded-tr-md rounded-bl-md rounded-br-none border border-white/25 bg-black/40 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/80 backdrop-blur">
              Client Story {pad(index + 1)}
            </span>
            {duration ? (
              <span className="rounded-full bg-black/50 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur">
                {formatTime(duration)}
              </span>
            ) : null}
          </span>

          {/* Play button with a soft pulse */}
          <span className="relative grid h-18 w-18 place-items-center rounded-full bg-white text-black shadow-[0_10px_40px_rgba(0,0,0,0.45)] transition-transform duration-500 ease-out group-hover:scale-110">
            <span className="absolute inset-0 animate-ping rounded-full bg-white/40 [animation-duration:2.2s]" aria-hidden="true" />
            <svg viewBox="0 0 24 24" className="relative ml-1 h-7 w-7" fill="currentColor" aria-hidden="true">
              <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l10.6-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14z" />
            </svg>
          </span>

          {/* Bottom hint */}
          <span className="absolute right-4 bottom-4 left-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-white/80">
            <span className="block h-px w-6 bg-white/60" aria-hidden="true" />
            Watch with sound
          </span>
        </button>
      ) : null}
    </article>
  )
}

export default function TestimonialSection({ data }: TestimonialSectionProps) {
  const [activeKey, setActiveKey] = useState<string | null>(null)
  const sectionRef = useRef<HTMLElement>(null)
  // react-splide's class-component ref types don't match React 19's, so it is typed loosely
  const splideRef = useRef<{ splide?: SplideCore } | null>(null)

  const videoCount = data?.videos?.length ?? 0

  // When the slider moves, stop whatever is playing
  useEffect(() => {
    const splide = splideRef.current?.splide
    if (!splide) return
    const onMove = () => {
      sectionRef.current?.querySelectorAll('video').forEach((v) => {
        v.pause()
        v.muted = true
      })
      setActiveKey(null)
    }
    splide.on('move', onMove)
    return () => {
      splide.off('move')
    }
  }, [videoCount])

  const videos = (data?.videos ?? []).filter((v) => v?.url)
  if (!videos.length) {
    return null
  }

  const title = data?.sectionTitle ?? 'Client reviews that build trust'
  const subtitle = data?.sectionSubtitle ??
    'Explore real feedback from clients who have experienced my work and trusted my process. Each testimonial reflects my commitment to quality.'
  const rating = data?.rating ?? 4.9
  const reviewCount = data?.reviewCount ?? 3000
  const formattedReviewCount = reviewCount?.toLocaleString ? reviewCount.toLocaleString('en-US') : String(reviewCount)

  // Stop every video except `keep` (used when another video starts, or the slider moves)
  const stopOthers = (keep?: HTMLVideoElement) => {
    sectionRef.current?.querySelectorAll('video').forEach((v) => {
      if (v === keep) return
      v.pause()
      v.muted = true
      v.currentTime = 0.1
    })
  }

  // Only one video plays with sound at a time
  const activate = (key: string) => (video: HTMLVideoElement) => {
    stopOthers(video)
    setActiveKey(key)
  }

  const canSlide = videos.length > 3

  return (
    <section ref={sectionRef} className="bg-black text-white py-20">
      <div className="max-w-350 mx-auto px-4">
        <div className="text-center mb-14">
          <div className="flex items-center justify-center gap-4 mb-4">
            <span className="block h-0.5 w-14 bg-white"></span>
            <p className=" text-base md:text-lg text-[#d8d8d8]">
              Our Testimonials
            </p>
          </div>
          <h2 className="mt-6 text-4xl md:text-5xl  font-bold tracking-tight text-white">
            {title}
          </h2>
          <p className="section-description mx-auto mt-4 max-w-3xl text-slate-300">
            {subtitle}
          </p>
        </div>

        {/* 3 videos per row on desktop (2 on tablet, 1 on mobile); the rest slide in */}
        <Splide
          ref={splideRef as never}
          options={{
            type: 'slide',
            rewind: true,
            perPage: 3,
            perMove: 1,
            gap: '24px',
            arrows: false,
            pagination: false,
            speed: 900,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            drag: canSlide,
            breakpoints: {
              1024: { perPage: 2, drag: videos.length > 2 },
              640: { perPage: 1, padding: { right: '18%' }, gap: '16px', drag: videos.length > 1 },
            },
          }}
          aria-label="Client video testimonials"
        >
          {videos.map((item, index) => {
            const key = item._key ?? `${item.url}-${index}`
            return (
              <SplideSlide key={key}>
                <VideoCard
                  item={item}
                  index={index}
                  active={activeKey === key}
                  dimmed={activeKey !== null && activeKey !== key}
                  onActivate={activate(key)}
                  onDeactivate={() => setActiveKey((k) => (k === key ? null : k))}
                />
              </SplideSlide>
            )
          })}
        </Splide>

        {canSlide ? (
          <div className="mt-8 flex items-center justify-center gap-3">
            {(['<', '>'] as const).map((dir) => (
              <button
                key={dir}
                type="button"
                onClick={() => splideRef.current?.splide?.go(dir)}
                aria-label={dir === '<' ? 'Previous video' : 'Next video'}
                className="grid h-13 w-13 place-items-center rounded-tl-none rounded-tr-xl rounded-bl-xl rounded-br-none border border-white/30 text-white transition-colors duration-300 hover:border-white hover:bg-white hover:text-black"
              >
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" className={`h-4 w-4 ${dir === '<' ? 'rotate-180' : ''}`} aria-hidden="true">
                  <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            ))}
          </div>
        ) : null}

        {data?.testimonialCta?.href && data.testimonialCta.label ? (
          <div className="mt-10 flex justify-center">
            <ButtonLink href={data.testimonialCta.href} variant="light">
              {data.testimonialCta.label}
            </ButtonLink>
          </div>
        ) : null}

        <div className="mt-12 flex flex-col gap-6 lg:flex-row items-center justify-center">
          <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:gap-6">
            <div className="inline-flex items-center gap-2 text-sm text-slate-300">
              <span className="font-semibold text-white">{rating?.toFixed ? rating.toFixed(1) : rating}</span>
              <span className="flex items-center gap-1">
                {[...Array(5)].map((_, idx) => (
                  <svg key={idx} className="h-4 w-4 text-[#ff5722]" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.948a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.374 2.453a1 1 0 00-.364 1.118l1.287 3.947c.3.921-.755 1.688-1.538 1.118l-3.375-2.453a1 1 0 00-1.175 0l-3.374 2.453c-.782.57-1.838-.197-1.538-1.118l1.287-3.947a1 1 0 00-.364-1.118L2.39 9.375c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.948z" />
                  </svg>
                ))}
              </span>
            </div>
            <p className="text-sm font-semibold text-white">Over {formattedReviewCount} Reviews</p>
          </div>
        </div>
      </div>
    </section>
  )
}
