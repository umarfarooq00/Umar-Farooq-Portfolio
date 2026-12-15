import { createImageUrlBuilder } from '@sanity/image-url'
import type { SanityImageSource } from '@sanity/image-url'

import { dataset, projectId } from '../env'

// https://www.sanity.io/docs/image-url
const builder = createImageUrlBuilder({ projectId, dataset })

export const urlFor = (source: SanityImageSource) => {
  return builder.image(source)
}

// Widths every project screenshot is requested at. Keeping one shared list means the list page
// and the project page ask Sanity's CDN for the same files, so they stay cached and load fast.
const SCREENSHOT_WIDTHS = [640, 960, 1280, 1600, 1920]

type ScreenshotImage = {
  asset?: { url?: string; metadata?: { lqip?: string; dimensions?: { width?: number; height?: number } } }
}

/** src, srcSet, width/height and a blurred placeholder for a project screenshot (never upscaled). */
export function screenshotProps(image: ScreenshotImage & SanityImageSource, sizes: string) {
  const original = image.asset?.metadata?.dimensions?.width ?? 1920
  const widths = SCREENSHOT_WIDTHS.filter((w) => w < original).concat(Math.min(original, 1920))
  const url = (w: number) => builder.image(image).width(w).auto('format').quality(80).url()
  const w = image.asset?.metadata?.dimensions?.width
  const h = image.asset?.metadata?.dimensions?.height
  const lqip = image.asset?.metadata?.lqip
  return {
    src: url(widths[Math.min(3, widths.length - 1)]),
    srcSet: widths.map((x) => `${url(x)} ${x}w`).join(', '),
    sizes,
    width: w,
    height: h,
    style: lqip ? { backgroundImage: `url(${lqip})`, backgroundSize: 'cover' } : undefined,
  }
}
