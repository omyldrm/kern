import Image from 'next/image'
import { avatarUrl } from '@/lib/media'

// Renders inside an element that already has the avatar's size and shape.
export default function Avatar({ url, className }: { url: string | null; className?: string }) {
  return (
    <div className={className} style={{ position: 'relative', overflow: 'hidden' }}>
      {url && <Image src={avatarUrl(url)} alt="" fill sizes="64px" unoptimized style={{ objectFit: 'cover' }} />}
    </div>
  )
}
