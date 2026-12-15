'use client'

import { useMemo, useRef, useState, type CSSProperties } from 'react'
import { Splide, SplideSlide } from '@splidejs/react-splide'
import type { Splide as SplideCore } from '@splidejs/splide'
import '@splidejs/react-splide/css'
import { urlFor } from '../sanity/lib/image'
import type { OurProjectsProject, OurProjectsProps } from '../types/type'
import ButtonLink, { ButtonArrow, buttonClass } from './ui/ButtonLink'

const VIEWPORT_REM = 30 // height of the "browser window" each homepage scrolls inside

const domainOf = (href?: string) => href?.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '')

/** One project: a browser window whose full-page screenshot scrolls top → bottom on hover. */
function ProjectCard({ project, eager }: { project: OurProjectsProject; eager: boolean }) {
  const dims = project.image?.asset?.metadata?.dimensions
  const ratio = dims?.width && dims?.height ? dims.height / dims.width : 3
  // Longer pages scroll for longer, so every page moves at the same calm speed
  const scrollMs = Math.round(Math.min(Math.max(ratio * 1600, 2500), 12000))
  const lqip = project.image?.asset?.metadata?.lqip
  const domain = domainOf(project.link?.href)

  return (
    <article className="group flex h-full flex-col">
      <div className="overflow-hidden rounded-tl-none rounded-tr-3xl rounded-bl-3xl rounded-br-none border border-black bg-white shadow-[0_20px_50px_rgba(0,0,0,0.06)] transition-shadow duration-500 group-hover:shadow-[0_30px_70px_rgba(0,0,0,0.16)]">
        {/* Browser bar */}
        <div className="flex items-center gap-3 border-b border-black/10 bg-[#f6f6f6] px-4 py-3">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f57]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#febc2e]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#28c840]" />
          </span>
          <span className="truncate rounded-md bg-white px-3 py-1 text-xs font-medium text-black/60">
            {domain || project.title}
          </span>
        </div>

        {/* Full-page screenshot */}
        <div
          className="relative overflow-hidden bg-[#f1f1f1]"
          style={{ height: `${VIEWPORT_REM}rem`, ...(lqip ? { backgroundImage: `url(${lqip})`, backgroundSize: 'cover', backgroundPosition: 'top' } : {}) }}
        >
          {project.image ? (
            <img
              src={urlFor(project.image).width(640).auto('format').quality(75).url()}
              srcSet={`${urlFor(project.image).width(640).auto('format').quality(75).url()} 640w, ${urlFor(project.image).width(960).auto('format').quality(75).url()} 960w, ${urlFor(project.image).width(1280).auto('format').quality(70).url()} 1280w`}
              sizes="(min-width: 1280px) 440px, (min-width: 768px) 50vw, 100vw"
              alt={`${project.title ?? 'Project'} — full homepage`}
              width={dims?.width}
              height={dims?.height}
              loading={eager ? 'eager' : 'lazy'}
              decoding="async"
              className="absolute top-0 left-0 block h-auto w-full translate-y-0 transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform group-hover:translate-y-[calc(-100%+var(--vh))] group-hover:ease-linear group-hover:[transition-duration:var(--scroll-ms)]"
              style={{ '--vh': `${VIEWPORT_REM}rem`, '--scroll-ms': `${scrollMs}ms` } as CSSProperties}
            />
          ) : null}

          {/* Hint, fades out once the page starts scrolling */}
          <span className="pointer-events-none absolute right-4 bottom-4 rounded-full bg-black/80 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.15em] text-white backdrop-blur transition-opacity duration-500 group-hover:opacity-0">
            Hover to scroll
          </span>
        </div>
      </div>

      {/* Caption */}
      <div className="mt-5 flex items-center justify-between gap-4">
        <div className="min-w-0">
          <h3 className="truncate text-2xl font-bold tracking-tight text-black">{project.title}</h3>
          {domain ? <p className="mt-1 truncate text-sm font-medium text-black/50">{domain}</p> : null}
        </div>
        <div className="flex shrink-0 gap-2">
          {project.link?.href ? (
            <a
              href={/^https?:/.test(project.link.href) ? project.link.href : `https://${project.link.href}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Visit ${project.title} live store`}
              className="grid h-11 w-11 place-items-center rounded-tl-none rounded-tr-lg rounded-bl-lg rounded-br-none border border-black text-black transition-colors duration-300 hover:bg-black hover:text-white"
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-4 w-4" aria-hidden="true">
                <path d="M4.5 11.5l7-7M5.5 4.5h6v6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </a>
          ) : null}
          {project.slug ? (
            <ButtonLink href={`/proof-of-work/${project.slug}`} variant="primary" className="h-11! min-w-0! px-5! text-sm!">
              View Case
            </ButtonLink>
          ) : null}
        </div>
      </div>
    </article>
  )
}

export default function OurProjects({ data }: { data?: OurProjectsProps } = {}) {
  const [activeTab, setActiveTab] = useState(0)
  // Instance of the react-splide component (its .splide is the slider); typed loosely because
  // react-splide's class-component ref types don't match React 19's
  const splideRef = useRef<{ splide?: SplideCore } | null>(null)

  const normalizedTabs = useMemo(() => (data?.tabs ?? []).filter(Boolean), [data?.tabs])
  const safeActiveIndex = activeTab >= normalizedTabs.length ? 0 : activeTab
  const activeTabData = normalizedTabs[safeActiveIndex]
  const projects = activeTabData?.projects ?? []
  const canSlide = projects.length > 1

  if (!normalizedTabs.length) {
    return null
  }

  return (
    <section className="grid-lines bg-[#d3d3d345] py-10 md:py-20 text-[#111111]">
      <div className="mx-auto max-w-350 px-4 sm:px-6 lg:px-8">
        <div className="mb-14 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            {data?.sectionSubtitle ? (
              <p className="mb-3 text-base md:text-lg flex gap-2 items-center font-semibold capitalize text-black">
                <span className="block h-0.5 w-14 bg-black"></span>
                {data.sectionSubtitle}
              </p>
            ) : null}
            {data?.sectionTitle ? (
              <h2 className="text-4xl md:text-5xl  font-bold tracking-tight text-black">
                {data.sectionTitle}
              </h2>
            ) : null}
          </div>
          <div className="flex flex-wrap gap-3">
            {normalizedTabs.map((tab, index) => {
              const isActive = index === safeActiveIndex
              return (
                <button
                  key={tab.title || index}
                  type="button"
                  onClick={() => setActiveTab(index)}
                  aria-pressed={isActive}
                  className={buttonClass(
                    isActive ? 'primary' : 'outline',
                    // Active tab stays solid black (no hover inversion)
                    isActive ? 'pointer-events-none shadow-lg' : 'bg-white'
                  )}
                >
                  <span>{tab.title}</span>
                  <ButtonArrow />
                </button>
              )
            })}
          </div>
        </div>

        {/* key: switching tabs re-mounts the slider, so the new cards fade up in */}
        <div key={safeActiveIndex} className="animate-[projects-in_700ms_cubic-bezier(0.22,1,0.36,1)_both]">
          {canSlide ? (
            <>
              <Splide
                ref={splideRef as never}
                options={{
                  type: 'loop',
                  perPage: 3,
                  perMove: 1,
                  gap: '28px',
                  pagination: false,
                  arrows: false,
                  autoplay: true,
                  interval: 4000,
                  pauseOnHover: true,
                  pauseOnFocus: true,
                  speed: 1100,
                  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  waitForTransition: true,
                  drag: true,
                  flickPower: 300,
                  breakpoints: {
                    1280: { perPage: 2 },
                    768: { perPage: 1, padding: { right: '12%' }, gap: '16px' },
                  },
                }}
                aria-label={`${activeTabData?.title ?? ''} projects`}
              >
                {projects.map((project, index) => (
                  <SplideSlide key={project.slug ?? `${project.title}-${index}`}>
                    <ProjectCard project={project} eager={index < 3} />
                  </SplideSlide>
                ))}
              </Splide>

              <div className="mt-10 flex items-center justify-end gap-3">
                {(['<', '>'] as const).map((dir) => (
                  <button
                    key={dir}
                    type="button"
                    onClick={() => splideRef.current?.splide?.go(dir)}
                    aria-label={dir === '<' ? 'Previous project' : 'Next project'}
                    className="grid h-13 w-13 place-items-center rounded-tl-none rounded-tr-xl rounded-bl-xl rounded-br-none border border-black bg-white text-black transition-colors duration-300 hover:bg-black hover:text-white"
                  >
                    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.75" className={`h-4 w-4 ${dir === '<' ? 'rotate-180' : ''}`} aria-hidden="true">
                      <path d="M3 8h10M9 4l4 4-4 4" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="grid gap-7 md:grid-cols-2 xl:grid-cols-3">
              {projects.map((project, index) => (
                <ProjectCard key={project.slug ?? `${project.title}-${index}`} project={project} eager />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
