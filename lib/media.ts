// Client-safe helpers for building Cloudinary delivery URLs.
// Cloudinary applies transformations placed right after "/upload/" in a URL.

import type { MediaType } from '@/types'

function transform(url: string, transformation: string) {
  const marker = '/upload/'
  const i = url.indexOf(marker)
  if (i === -1) return url
  const at = i + marker.length
  return `${url.slice(0, at)}${transformation}/${url.slice(at)}`
}

function withExtension(url: string, ext: string) {
  return url.replace(/\.[a-z0-9]+$/i, `.${ext}`)
}

/** Full-size media for a post, cropped to the 4:5 frame used across the app. */
export function postMediaUrl(url: string, type: MediaType) {
  if (type === 'video') return withExtension(transform(url, 'c_fill,ar_4:5,w_1080,q_auto'), 'mp4')
  return transform(url, 'c_fill,ar_4:5,g_auto,w_1080,f_auto,q_auto')
}

/** Square thumbnail; for videos, the first frame as an image. */
export function thumbnailUrl(url: string, type: MediaType, size = 400) {
  if (type === 'video') return withExtension(transform(url, `so_0,c_fill,ar_1:1,w_${size},q_auto`), 'jpg')
  return transform(url, `c_fill,ar_1:1,g_auto,w_${size},f_auto,q_auto`)
}

export function avatarUrl(url: string, size = 128) {
  return transform(url, `c_fill,g_face,w_${size},h_${size},f_auto,q_auto`)
}
