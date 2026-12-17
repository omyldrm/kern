'use client'

// Browser-side helpers for calling the kern API and uploading media.

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message)
  }
}

/** fetch + JSON with kern's error shape. Sends the user to /login when the session is gone. */
export async function api<T = unknown>(url: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const { json, ...rest } = init ?? {}
  const res = await fetch(url, {
    ...rest,
    headers: json !== undefined ? { 'Content-Type': 'application/json', ...rest.headers } : rest.headers,
    body: json !== undefined ? JSON.stringify(json) : rest.body,
  })

  const data = await res.json().catch(() => ({}))

  if (res.status === 401) {
    window.location.href = '/login'
    throw new ApiError('please sign in.', 401)
  }
  if (!res.ok) throw new ApiError(data.error || 'something went wrong.', res.status)

  return data as T
}

const MAX_UPLOAD_BYTES = 100 * 1024 * 1024

/** Uploads a file straight to Cloudinary using a signature from /api/uploads/sign. */
export async function uploadMedia(file: File, kind: 'post' | 'avatar') {
  const isVideo = file.type.startsWith('video/')
  if (!file.type.startsWith('image/') && !isVideo) throw new Error('please choose a photo or video.')
  if (kind === 'avatar' && isVideo) throw new Error('profile photos must be images.')
  if (file.size > MAX_UPLOAD_BYTES) throw new Error('that file is too large (max 100 MB).')

  const sig = await api<{ cloudName: string; apiKey: string; timestamp: number; folder: string; signature: string }>(
    '/api/uploads/sign',
    { method: 'POST', json: { kind } }
  )

  const form = new FormData()
  form.append('file', file)
  form.append('api_key', sig.apiKey)
  form.append('timestamp', String(sig.timestamp))
  form.append('folder', sig.folder)
  form.append('signature', sig.signature)

  const res = await fetch(`https://api.cloudinary.com/v1_1/${sig.cloudName}/auto/upload`, {
    method: 'POST',
    body: form,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(data?.error?.message || 'upload failed. try again.')

  return {
    url: data.secure_url as string,
    mediaType: data.resource_type === 'video' ? ('video' as const) : ('image' as const),
  }
}
