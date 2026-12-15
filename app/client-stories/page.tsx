import type { Metadata } from 'next'
import ClientStories from '@/components/ClientStories'
import { client } from '../../sanity/lib/client'
import GET_TESTIMONIALS from '../../sanity/queries/gettestimonials'
import type { TestimonialProps } from '@/types/type'

export const metadata: Metadata = {
  title: 'Client Stories | Umar Farooq Yousafzai',
  description: 'Video testimonials from store owners who worked with Umar Farooq on their Shopify and WordPress stores.',
}

export default async function ClientStoriesPage() {
  const data = await client.fetch<TestimonialProps | null>(GET_TESTIMONIALS)
  return <ClientStories data={data} />
}
