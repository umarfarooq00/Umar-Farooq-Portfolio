export const GET_TESTIMONIALS = `*[_type == "siteTestimonials"][0]{
  sectionTitle,
  sectionSubtitle,
  rating,
  reviewCount,
  testimonialCta{label, href},
  videos[]{
    _key,
    "url": asset->url,
    "mimeType": asset->mimeType,
    "poster": poster.asset->url
  },
  testimonials[]{
    quote,
    name,
    role,
    image{asset->{url}}
  }
}`

export default GET_TESTIMONIALS
