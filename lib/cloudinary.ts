import { createHash } from 'crypto'

// Server-only Cloudinary helpers. Client-safe URL helpers live in lib/media.ts.

export function getCloudinaryConfig() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME
  const apiKey = process.env.CLOUDINARY_API_KEY
  const apiSecret = process.env.CLOUDINARY_API_SECRET
  if (!cloudName || !apiKey || !apiSecret) return null
  return { cloudName, apiKey, apiSecret }
}

export const UPLOAD_FOLDERS = {
  post: 'kern/posts',
  avatar: 'kern/avatars',
} as const

export type UploadKind = keyof typeof UPLOAD_FOLDERS

/** Signs upload parameters the way Cloudinary expects: sorted key=value pairs + secret, SHA-1. */
export function signUploadParams(params: Record<string, string | number>, apiSecret: string) {
  const toSign = Object.keys(params)
    .sort()
    .map(key => `${key}=${params[key]}`)
    .join('&')
  return createHash('sha1').update(toSign + apiSecret).digest('hex')
}

/** True only for media hosted in this app's own Cloudinary account and upload folder. */
export function isOwnMediaUrl(url: string, kind: UploadKind) {
  const config = getCloudinaryConfig()
  if (!config) return false
  const prefix = `https://res.cloudinary.com/${config.cloudName}/`
  return url.startsWith(prefix) && url.includes(`/${UPLOAD_FOLDERS[kind]}/`)
}
