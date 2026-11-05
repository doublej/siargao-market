import { getPost } from '$lib/api'
import type { PageLoad } from './$types'

export const ssr = false

export const load: PageLoad = async ({ params }) => {
  const result = await getPost(params.post_id)
  return { result }
}
