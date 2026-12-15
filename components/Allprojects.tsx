import { screenshotProps } from '../sanity/lib/image'
import type { AllProjectsProps } from '../types/type'
import ButtonLink from './ui/ButtonLink'
import MarqueeText from './MarqueeText'

const pad = (n: number) => String(n).padStart(2, '0')

/*
 * Proof of Work page, built from the site's own design language:
 * - dark hero like "My Experience" (outlined big number, small corner chips)
 * - brand-name marquee like the homepage "E-COMMERCE • AVAILABLE FOR WORK" band
 * - zig-zag project rows: screenshot in the offset outline frame + floating number badge
 *   (same as the "Who's Umar" portrait and its "06+" badge)
 * - dark "Hire Me" call to action at the end
 */
export default function Allprojects({ data }: { data?: AllProjectsProps } = {}) {
  const projects = data?.projects ?? []

  if (!projects.length) {
    return null
  }

  const total = pad(projects.length)

  return (
    <>
      {/* ===== Hero (dark) ===== */}
      <section className="bg-[#0a0a0a] py-16 text-white md:py-24">
        <div className="mx-auto grid max-w-350 items-end gap-12 px-4 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            {data?.sectionSubtitle ? (
              <div className="mb-5 flex items-center gap-4">
                <span className="block h-0.5 w-14 bg-white" />
                <p className="text-base font-semibold text-white md:text-lg">{data.sectionSubtitle}</p>
              </div>
            ) : null}
            {data?.sectionTitle ? (
              <h1 className="text-5xl font-bold tracking-tight text-white md:text-6xl lg:text-7xl">{data.sectionTitle}</h1>
            ) : null}
            <p className="section-description mt-6 max-w-2xl text-white/60">
              Custom Shopify themes built from scratch with Liquid and JavaScript — homepages, collections, product pages
              and bundle builders for real brands.
            </p>
          </div>

          <div className="relative w-full overflow-hidden rounded-tl-none rounded-tr-2xl rounded-bl-2xl rounded-br-none border border-white/10 bg-white/3 p-6 sm:w-80 md:p-8">
            <span className="inline-flex rounded-tl-none rounded-tr-md rounded-bl-md rounded-br-none border border-white/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">
              Full Store Builds
            </span>
            <p
              className="mt-6 text-8xl leading-none font-bold tracking-tighter text-transparent"
              style={{ WebkitTextStroke: '1.5px rgba(255,255,255,0.6)' }}
            >
              {total}
            </p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.25em] text-white/60">Shopify Stores</p>
          </div>
        </div>
      </section>

      {/* ===== Brand marquee ===== */}
      <section className="grid-lines border-y border-black/10 bg-[#f1f1f1] py-6 md:py-8" aria-label="Brands">
        <MarqueeText items={projects.map((p) => p.title ?? '').filter(Boolean)} speed={35} />
      </section>

      {/* ===== Projects: zig-zag rows ===== */}
      <section className="grid-lines bg-white py-16 md:py-24">
        <div className="mx-auto flex max-w-350 flex-col gap-24 px-4 md:gap-32">
          {projects.map((project, index) => {
            const flip = index % 2 === 1
            const tags = project.tags ?? []
            const detailHref = project.slug ? `/proof-of-work/${project.slug}` : null

            return (
              <article
                key={project.slug ?? index}
                id={project.slug ?? undefined}
                className="grid scroll-mt-28 items-center gap-16 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)] lg:gap-20"
              >
                {/* Screenshot in the offset outline frame, with the floating number badge */}
                {project.image ? (
                  <div className={`group relative mr-4 md:mr-5 ${flip ? 'lg:order-2' : ''}`}>
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 translate-x-4 translate-y-4 rounded-tl-none rounded-tr-[40px] rounded-bl-[40px] rounded-br-none border border-(--primary) md:translate-x-5 md:translate-y-5"
                    />
                    <div className="relative overflow-hidden rounded-tl-none rounded-tr-[40px] rounded-bl-[40px] rounded-br-none bg-[#f1f1f1] transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-4 group-hover:translate-y-4 md:group-hover:translate-x-5 md:group-hover:translate-y-5">
                      <img
                        {...screenshotProps(project.image, '(min-width: 1400px) 780px, (min-width: 1024px) 56vw, 100vw')}
                        alt={`${project.title ?? 'Project'} — Shopify store screenshots`}
                        className="block h-auto w-full"
                        loading={index === 0 ? 'eager' : 'lazy'}
                        fetchPriority={index === 0 ? 'high' : 'auto'}
                        decoding="async"
                      />
                    </div>

                    <div
                      className={`absolute -bottom-8 rounded-tl-none rounded-tr-2xl rounded-bl-2xl rounded-br-none border border-(--primary) bg-white px-5 py-4 shadow-[0_20px_50px_rgba(0,0,0,0.12)] md:px-6 md:py-5 ${
                        flip ? 'left-4 sm:-left-6' : 'right-4 sm:-right-6'
                      }`}
                    >
                      <p className="text-4xl leading-none font-bold text-(--primary) md:text-5xl">{pad(index + 1)}</p>
                      <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.25em] text-black/60">
                        Project / {total}
                      </p>
                    </div>
                  </div>
                ) : null}

                {/* Content */}
                <div className={flip ? 'lg:order-1' : ''}>
                  <span className="inline-flex items-center gap-2 rounded-tl-none rounded-tr-md rounded-bl-md rounded-br-none border border-black/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-black/70">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: project.accentColor || '#0f0e0e' }}
                      aria-hidden="true"
                    />
                    Shopify · Full Store Build
                  </span>

                  <h2 className="mt-6 text-4xl font-bold tracking-tight text-(--primary) md:text-5xl">{project.title}</h2>

                  {project.description ? (
                    <p className="section-description mt-5 text-black/75">{project.description}</p>
                  ) : null}

                  {tags.length ? (
                    <ul className="mt-6 flex flex-wrap gap-2">
                      {tags.map((tag) => (
                        <li
                          key={tag}
                          className="rounded-tl-none rounded-tr-md rounded-bl-md rounded-br-none bg-[#f1f1f1] px-3 py-1.5 text-xs font-semibold text-black/75"
                        >
                          {tag}
                        </li>
                      ))}
                    </ul>
                  ) : null}

                  <div className="mt-10 flex flex-wrap gap-4">
                    {project.link?.href ? (
                      <ButtonLink href={project.link.href} variant="primary" newTab>
                        {project.link.label || 'Visit Live Store'}
                      </ButtonLink>
                    ) : null}
                    {detailHref ? (
                      <ButtonLink href={detailHref} variant="outline">
                        View Case
                      </ButtonLink>
                    ) : null}
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      {/* ===== Call to action (dark) ===== */}
      <section className="bg-[#0a0a0a] py-16 text-white md:py-24">
        <div className="mx-auto flex max-w-350 flex-col items-start justify-between gap-8 px-4 md:flex-row md:items-end">
          <div>
            <div className="mb-5 flex items-center gap-4">
              <span className="block h-0.5 w-14 bg-white" />
              <p className="text-base font-semibold text-white md:text-lg">Next Project</p>
            </div>
            <h2 className="text-4xl font-bold tracking-tight text-white md:text-5xl">Have a store in mind?</h2>
          </div>
          <ButtonLink href="/hire-me" variant="light">
            Hire Me
          </ButtonLink>
        </div>
      </section>
    </>
  )
}
