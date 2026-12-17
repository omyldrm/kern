'use client'

import Image from 'next/image'
import { thumbnailUrl } from '@/lib/media'
import type { PostDTO } from '@/types'

// A grid of square thumbnails. The grid and cell styles come from the page using it.
export default function PostGrid({
  posts,
  gridClassName,
  cellClassName,
  onOpen,
}: {
  posts: PostDTO[]
  gridClassName: string
  cellClassName: string
  onOpen: (post: PostDTO) => void
}) {
  return (
    <div className={gridClassName}>
      {posts.map(post => (
        <button
          key={post.id}
          className={cellClassName}
          style={{ position: 'relative', overflow: 'hidden', padding: 0, border: 'none' }}
          onClick={() => onOpen(post)}
          aria-label={`open post by ${post.author.username}`}
        >
          <Image
            src={thumbnailUrl(post.mediaUrl, post.mediaType)}
            alt=""
            fill
            sizes="33vw"
            unoptimized
            style={{ objectFit: 'cover' }}
          />
        </button>
      ))}
    </div>
  )
}
