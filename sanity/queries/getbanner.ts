export const GET_BANNER = `*[_type == "siteBanner"][0]{
  pretitle,
  title,
  headingLines,
  storesBuilt,
  description,
  image,
  secondaryImage,
  primaryCta{label, href},
  cvButton{label, "fileUrl": file.asset->url}
}`

export default GET_BANNER
