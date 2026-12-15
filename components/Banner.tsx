'use client'

import { useEffect, useMemo, useState } from 'react'
import type { BannerProps } from '../types/type'
import { urlFor } from '../sanity/lib/image'
import ButtonLink from './ui/ButtonLink'

export default function Banner({
  pretitle = "Hi there! 👋 I’m",
  title = "Umar Farooq",
  headingLines,
  description = "I believe that collaboration and creativity are the essence of progress. And I am dedicated to bringing a fresh perspective to every project undertake.",
  primaryCta,
  cvButton,
  image,
  // secondaryImage (the old black shape) is no longer used: the portrait now has its own block
}: BannerProps) {
  const lines = useMemo(() => headingLines?.filter(Boolean) ?? [], [headingLines]);
  const [lineIndex, setLineIndex] = useState(0);
  const [visibleLength, setVisibleLength] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!lines.length) return;

    const currentLine = lines[lineIndex % lines.length];
    const isComplete = visibleLength === currentLine.length;
    const delay = isComplete && !isDeleting ? 1800 : isDeleting ? 45 : 85;

    const timer = window.setTimeout(() => {
      if (!isDeleting && !isComplete) {
        setVisibleLength((length) => length + 1);
      } else if (!isDeleting && isComplete) {
        setIsDeleting(true);
      } else if (isDeleting && visibleLength > 0) {
        setVisibleLength((length) => length - 1);
      } else {
        setIsDeleting(false);
        setLineIndex((index) => (index + 1) % lines.length);
      }
    }, delay);

    return () => window.clearTimeout(timer);
  }, [isDeleting, lineIndex, lines, visibleLength]);

  const animatedTitle = lines.length
    ? lines[lineIndex % lines.length].slice(0, visibleLength)
    : title;

  const safePrimaryCta = primaryCta?.href && primaryCta?.label
    ? primaryCta
    : { label: "Let's Talk", href: "/hire-me" };
  // CV button: opens the CV file uploaded in Sanity (Banner → CV Button) in a new tab.
  // Hidden until a file is uploaded.
  const cvFileUrl = cvButton?.fileUrl;
  const cvLabel = cvButton?.label || "View CV";

  // Portrait: photo in the site's offset outline frame (same style as "Who's Umar"), with a status badge
  const portrait = image ? (
    <div className="group relative mx-auto mt-8 w-[calc(100%-1rem)] max-w-105 md:w-[calc(100%-1.25rem)] lg:mt-2 lg:ml-0 lg:max-w-none">
      <div
        aria-hidden="true"
        className="absolute inset-0 translate-x-4 translate-y-4 rounded-tl-none rounded-tr-[40px] rounded-bl-[40px] rounded-br-none border border-(--primary) md:translate-x-5 md:translate-y-5"
      />
      {/* On hover the photo glides down into the outline frame */}
      <div className="relative aspect-4/5 overflow-hidden rounded-tl-none rounded-tr-[40px] rounded-bl-[40px] rounded-br-none bg-[#f1f1f1] transition-transform duration-1000 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-4 group-hover:translate-y-4 md:group-hover:translate-x-5 md:group-hover:translate-y-5">
        <img
          src={urlFor(image).width(880).height(1100).auto('format').url()}
          alt={title || 'Umar Farooq'}
          width={880}
          height={1100}
          fetchPriority="high"
          className="h-full w-full object-cover object-top"
        />
      </div>

      {/* Availability badge */}
      <div className="absolute -bottom-6 left-4 z-10 flex items-center gap-3 rounded-tl-none rounded-tr-2xl rounded-bl-2xl rounded-br-none border border-(--primary) bg-white px-5 py-3.5 shadow-[0_20px_50px_rgba(0,0,0,0.12)] sm:-left-4">
        <span className="relative flex h-3 w-3" aria-hidden="true">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#22c55e] opacity-75" />
          <span className="relative inline-flex h-3 w-3 rounded-full bg-[#22c55e]" />
        </span>
        <span className="text-xs font-semibold uppercase tracking-[0.2em] text-black/80">Available for work</span>
      </div>
    </div>
  ) : null

  return (
    <section className="relative overflow-hidden bg-white pt-7 pb-20 md:pt-10 lg:pb-28">
      <div className="max-w-350 mx-auto px-4 relative z-10">
        <p className="text-sm uppercase tracking-[0.2em] mb-4 text-(--primary) font-semibold">
          {pretitle}
        </p>
        <h1 className="text-5xl sm:text-6xl lg:text-[70px] xl:text-[85px] sm:mb-6 mb-4 font-bold tracking-widest text-(--primary)">
          {animatedTitle}
          {lines.length ? (
            <span
              className="ml-1 inline-block h-[0.85em] w-0.75 translate-y-[0.08em] animate-pulse bg-(--primary)"
              aria-hidden="true"
            />
          ) : null}
        </h1>

        <div className="grid items-start gap-10 lg:items-center lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16 xl:gap-20">
          {/* Text first on mobile, photo on the left from lg */}
          <div className="lg:order-2">
            <p className="section-description lg:max-w-212.5 text-black mb-8">
              {description}
            </p>
            <div className="flex flex-wrap items-start gap-4">
              <ButtonLink href={safePrimaryCta.href} variant="primary">
                {safePrimaryCta.label}
              </ButtonLink>
              {cvFileUrl ? (
                <ButtonLink href={cvFileUrl} variant="outline" newTab>
                  {cvLabel}
                </ButtonLink>
              ) : null}
            </div>
            <div className="relative hidden lg:flex flex-col items-start mt-10">
              <h2
                className="whitespace-nowrap text-[50px] lg:text-[54px] xl:text-[70px] 2xl:text-[80px] font-bold tracking-tighter text-transparent"
                style={{ WebkitTextStroke: "1px #333" }}
              >
                FULL STACK DEV
              </h2>
              <h2
                className="whitespace-nowrap text-[50px] lg:text-[54px] xl:text-[70px] 2xl:text-[80px] font-bold tracking-tighter text-transparent select-none"
                aria-hidden="true"
                style={{
                  WebkitTextStroke: "1px #ccc",
                  transform: "scaleY(-1)",
                  maskImage: "linear-gradient(transparent, rgb(18 15 37 / 96%))",
                  marginTop: "-0.45em",
                }}
              >
                FULL STACK DEV
              </h2>
            </div>
          </div>

          <div className="lg:order-1">{portrait}</div>
        </div>
      </div>
    </section>
  );
}
