import { NextResponse } from 'next/server'
import { getCurrentUser } from '@/lib/auth'
import { getCloudinaryConfig, signUploadParams, UPLOAD_FOLDERS, type UploadKind } from '@/lib/cloudinary'
import { jsonError, readJson, serverError, unauthorized } from '@/lib/api'

// Returns a short-lived signature so the browser can upload straight to Cloudinary
// without the API secret ever leaving the server.
export async function POST(req: Request) {
  try {
    const user = await getCurrentUser()
    if (!user) return unauthorized()

    const config = getCloudinaryConfig()
    if (!config) return jsonError('uploads are not set up yet (missing Cloudinary keys).', 503)

    const body = await readJson(req)
    const kind: UploadKind = body?.kind === 'avatar' ? 'avatar' : 'post'

    const params = { folder: UPLOAD_FOLDERS[kind], timestamp: Math.floor(Date.now() / 1000) }

    return NextResponse.json({
      cloudName: config.cloudName,
      apiKey: config.apiKey,
      ...params,
      signature: signUploadParams(params, config.apiSecret),
    })
  } catch (error) {
    return serverError(error)
  }
}
