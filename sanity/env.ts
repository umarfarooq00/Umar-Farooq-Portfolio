// Sanity project settings. These values are public (they ship in the browser bundle anyway),
// so they have defaults: the site still builds on a host where the env variables weren't set.
export const apiVersion =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || '2026-04-04'

export const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production'

export const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID || 's5ithb87'
