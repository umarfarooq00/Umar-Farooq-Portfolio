import Link from 'next/link'
import { notFound } from 'next/navigation'
import { urlFor, screenshotProps } from '../../../sanity/lib/image'
import { client } from '../../../sanity/lib/client'
import GET_PROJECT from '../../../sanity/queries/getproject'
import GET_OUR_PROJECT from '../../../sanity/queries/getourproject'
import type { AllProjectsProject } from '../../../types/type'
import ButtonLink from '../../../components/ui/ButtonLink'

type ProjectPageProps = {
	params: Promise<{ slug: string }>
}

type ProjectNavItem = { title?: string; slug?: string }

const GET_PROJECT_NAV = `*[_type == "siteAllProjects"][0].projects[]{ title, "slug": slug.current }`

// Every store was a full build: all of these were designed in Figma and coded from scratch
const FULL_STORE = [
	'Homepage',
	'Collection Pages',
	'Product Pages',
	'Cart & Cart Drawer',
	'Header, Menu & Footer',
	'Search',
	'Content Pages (About, FAQ, Contact)',
	'Blog & Articles',
	'Customer Accounts',
	'404 & Password Page',
]

// Tags that are not extra features (how it was built, or pages already in FULL_STORE)
const NOT_FEATURES = ['custom theme', 'liquid + js', 'full store build', 'homepage', 'collection', 'pdp']

const pad = (n: number) => String(n).padStart(2, '0')

export default async function ProjectPage({ params }: ProjectPageProps) {
	const { slug } = await params
	const [found, nav] = await Promise.all([
		client.fetch<AllProjectsProject | null>(GET_PROJECT, { slug }),
		client.fetch<ProjectNavItem[] | null>(GET_PROJECT_NAV),
	])
	const project = found ?? (await client.fetch<AllProjectsProject | null>(GET_OUR_PROJECT, { slug }))

	if (!project) {
		notFound()
	}

	const accent = project.accentColor || '#0f0e0e'
	const tags = project.tags ?? []
	// Project-specific extras (e.g. Bundles, Bundle Builder) come first, then the full store
	const features = tags.filter((t) => !NOT_FEATURES.includes(t.toLowerCase()))
	const pages = [...features, ...FULL_STORE]
	const liveHref = project.link?.href
	const liveLabel = liveHref?.replace(/^https?:\/\//, '').replace(/\/$/, '')

	// Previous / next project (wraps around)
	const list = (nav ?? []).filter((p) => p.slug)
	const position = list.findIndex((p) => p.slug === slug)
	const next = position >= 0 && list.length > 1 ? list[(position + 1) % list.length] : null
	const prev = position >= 0 && list.length > 1 ? list[(position - 1 + list.length) % list.length] : null

	const meta = [
		{ label: 'Client', value: project.title },
		{ label: 'Industry', value: project.industry },
		{ label: 'Platform', value: 'Shopify' },
		{ label: 'Workflow', value: 'Figma → Custom Theme' },
		{ label: 'Built with', value: 'Liquid · JavaScript · CSS' },
	].filter((m) => m.value)

	return (
		<>
			{/* ===== Hero (dark) ===== */}
			<section className="bg-[#0a0a0a] pt-12 pb-40 text-white md:pt-16 md:pb-56">
				<div className="mx-auto max-w-350 px-4">
					<Link
						href="/proof-of-work"
						className="inline-flex items-center gap-2 text-sm font-semibold text-white/60 transition-colors duration-300 hover:text-white"
					>
						<span aria-hidden="true">←</span> Proof of Work
					</Link>

					<div className="mt-10 grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_auto]">
						<div>
							<span className="inline-flex items-center gap-2 rounded-tl-none rounded-tr-md rounded-bl-md rounded-br-none border border-white/20 px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.2em] text-white/70">
								<span className="h-2 w-2 rounded-full" style={{ backgroundColor: accent }} aria-hidden="true" />
								Shopify · Full Store Build
							</span>
							<h1 className="mt-6 text-5xl font-bold tracking-tight text-white md:text-7xl">{project.title}</h1>
							{project.description ? (
								<p className="section-description mt-6 max-w-2xl text-white/60">{project.description}</p>
							) : null}
						</div>
						{liveHref ? (
							<ButtonLink href={liveHref} variant="light" newTab>
								{project.link?.label || 'Visit Live Store'}
							</ButtonLink>
						) : null}
					</div>
				</div>
			</section>

			{/* ===== Big screenshot, overlapping the hero, in the offset outline frame ===== */}
			{project.image ? (
				<section className="relative">
					<div className="mx-auto -mt-28 max-w-350 px-4 md:-mt-44">
						<div className="group relative mr-4 md:mr-5">
							<div
								aria-hidden="true"
								className="absolute inset-0 translate-x-4 translate-y-4 rounded-tl-none rounded-tr-[40px] rounded-bl-[40px] rounded-br-none border border-(--primary) md:translate-x-5 md:translate-y-5"
							/>
							<a
								href={project.image.asset?.url ?? urlFor(project.image).url()}
								target="_blank"
								rel="noopener noreferrer"
								aria-label={`Open the full ${project.title} screenshot`}
								className="relative block overflow-hidden rounded-tl-none rounded-tr-[40px] rounded-bl-[40px] rounded-br-none bg-[#f1f1f1] shadow-[0_30px_80px_rgba(0,0,0,0.18)] transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-4 group-hover:translate-y-4 md:group-hover:translate-x-5 md:group-hover:translate-y-5"
							>
								<img
									{...screenshotProps(project.image, '(min-width: 1400px) 1350px, 100vw')}
									alt={`${project.title ?? 'Project'} — Shopify store screenshots`}
									className="block h-auto w-full"
									loading="eager"
									fetchPriority="high"
									decoding="async"
								/>
							</a>
						</div>
					</div>
				</section>
			) : null}

			{/* ===== Case content ===== */}
			<section className="grid-lines bg-white py-20 md:py-28">
				<div className="mx-auto grid max-w-350 gap-12 px-4 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-20">
					{/* Project facts (dark card, like the experience cards) */}
					<aside className="self-start lg:sticky lg:top-28">
						<div className="rounded-tl-none rounded-tr-2xl rounded-bl-2xl rounded-br-none border border-white/10 bg-[#0a0a0a] p-6 text-white md:p-8">
							<p
								className="text-6xl leading-none font-bold tracking-tighter text-transparent"
								style={{ WebkitTextStroke: '1.5px rgba(255,255,255,0.5)' }}
								aria-hidden="true"
							>
								{pad(position >= 0 ? position + 1 : 1)}
							</p>
							<dl className="mt-8 divide-y divide-white/10">
								{meta.map((m) => (
									<div key={m.label} className="flex items-baseline justify-between gap-4 py-3.5">
										<dt className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">{m.label}</dt>
										<dd className="text-right text-sm font-semibold text-white">{m.value}</dd>
									</div>
								))}
								{liveHref ? (
									<div className="flex items-baseline justify-between gap-4 py-3.5">
										<dt className="text-[11px] font-semibold uppercase tracking-[0.2em] text-white/50">Live Site</dt>
										<dd>
											<a
												href={liveHref}
												target="_blank"
												rel="noopener noreferrer"
												className="inline-flex items-center gap-1.5 text-sm font-semibold text-white underline-offset-4 hover:underline"
											>
												{liveLabel}
												<span aria-hidden="true">↗</span>
											</a>
										</dd>
									</div>
								) : null}
							</dl>
						</div>
					</aside>

					{/* Story */}
					<div>
						{project.about ? (
							<div>
								<div className="mb-5 flex items-center gap-4">
									<span className="block h-0.5 w-14 bg-black" />
									<p className="text-base font-semibold text-black md:text-lg">About the Brand</p>
								</div>
								<p className="section-description whitespace-pre-line text-black/75">{project.about}</p>
							</div>
						) : null}

						{project.whatIBuilt ? (
							<div className="mt-14">
								<div className="mb-5 flex items-center gap-4">
									<span className="block h-0.5 w-14 bg-black" />
									<p className="text-base font-semibold text-black md:text-lg">What I Built</p>
								</div>
								<h2 className="text-3xl font-bold tracking-tight text-(--primary) md:text-4xl">
									From Figma to a live store, built from scratch
								</h2>
								<p className="section-description mt-6 whitespace-pre-line text-black/75">{project.whatIBuilt}</p>
							</div>
						) : null}

						{pages.length ? (
							<div className="mt-14">
								<div className="mb-6 flex items-center gap-4">
									<span className="block h-0.5 w-14 bg-black" />
									<p className="text-base font-semibold text-black md:text-lg">Everything I Built — The Full Store</p>
								</div>
								<ul className="grid gap-4 sm:grid-cols-2" aria-label="Pages and features built">
									{pages.map((page, i) => {
										const isFeature = i < features.length
										return (
										<li
											key={page}
											className={`flex items-center justify-between gap-4 rounded-tl-none rounded-tr-2xl rounded-bl-2xl rounded-br-none border px-6 py-5 ${
												isFeature ? 'border-black bg-[#0a0a0a] text-white' : 'border-black/10 bg-[#f1f1f1] text-(--primary)'
											}`}
										>
											<span>
												{isFeature ? (
													<span className="mb-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-white/60">
														Custom Feature
													</span>
												) : null}
												<span className="text-lg font-bold">{page}</span>
											</span>
											<span
												className="text-3xl leading-none font-bold tracking-tighter text-transparent"
												style={{ WebkitTextStroke: isFeature ? '1px rgba(255,255,255,0.5)' : '1px rgba(0,0,0,0.35)' }}
												aria-hidden="true"
											>
												{pad(i + 1)}
											</span>
										</li>
										)
									})}
								</ul>
							</div>
						) : null}
					</div>
				</div>
			</section>

			{/* ===== Previous / next project ===== */}
			{prev && next ? (
				<section className="grid-lines border-t border-black/10 bg-[#f1f1f1]">
					<div className="mx-auto grid max-w-350 px-4 sm:grid-cols-2">
						{[
							{ item: prev, label: '← Previous Project', align: 'sm:text-left' },
							{ item: next, label: 'Next Project →', align: 'sm:text-right sm:border-l' },
						].map(({ item, label, align }) => (
							<Link
								key={label}
								href={`/proof-of-work/${item.slug}`}
								className={`group block border-black/10 py-10 md:py-14 ${align} ${label.startsWith('Next') ? 'border-t sm:border-t-0 sm:pl-10' : 'sm:pr-10'}`}
							>
								<p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-black/50">{label}</p>
								<p className="mt-3 text-3xl font-bold tracking-tight text-(--primary) transition-transform duration-500 group-hover:translate-x-2 md:text-4xl">
									{item.title}
								</p>
							</Link>
						))}
					</div>
				</section>
			) : null}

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
