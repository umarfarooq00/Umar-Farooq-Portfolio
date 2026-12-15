const GET_PROJECT = `*[_type == "siteAllProjects" && count(projects[slug.current == $slug]) > 0][0].projects[slug.current == $slug][0]{
  title,
  "slug": slug.current,
  industry,
  about,
  whatIBuilt,
  accentColor,
  tags,
  description,
  image {
    asset->{_id, url, metadata { lqip, dimensions { width, height } }},
    hotspot
  },
  link { label, href }
}`

export default GET_PROJECT