export type PublicImageType = 'image/png' | 'image/jpeg' | 'image/gif' | 'image/webp'

const EXTENSIONS: Record<PublicImageType, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/gif': 'gif',
  'image/webp': 'webp',
}

export const PUBLIC_IMAGE_ACCEPT = 'image/png,image/jpeg,image/gif,image/webp'

export const PUBLIC_IMAGE_TYPES = new Set<string>([
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/gif',
  'image/webp',
])

function hasBytes(bytes: Uint8Array, signature: number[], offset = 0) {
  if (bytes.length < offset + signature.length) return false
  return signature.every((value, index) => bytes[offset + index] === value)
}

export function detectPublicImage(
  bytes: Uint8Array,
): { contentType: PublicImageType; extension: string } | null {
  if (hasBytes(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { contentType: 'image/png', extension: EXTENSIONS['image/png'] }
  }
  if (hasBytes(bytes, [0xff, 0xd8, 0xff])) {
    return { contentType: 'image/jpeg', extension: EXTENSIONS['image/jpeg'] }
  }
  if (
    hasBytes(bytes, [0x47, 0x49, 0x46, 0x38, 0x37, 0x61]) ||
    hasBytes(bytes, [0x47, 0x49, 0x46, 0x38, 0x39, 0x61])
  ) {
    return { contentType: 'image/gif', extension: EXTENSIONS['image/gif'] }
  }
  if (
    hasBytes(bytes, [0x52, 0x49, 0x46, 0x46]) &&
    hasBytes(bytes, [0x57, 0x45, 0x42, 0x50], 8)
  ) {
    return { contentType: 'image/webp', extension: EXTENSIONS['image/webp'] }
  }
  return null
}

export function publicImageStorageName(originalName: string, extension: string) {
  const cleaned = originalName.replace(/[^a-zA-Z0-9._-]/g, '_')
  const withoutExtension = cleaned.replace(/\.[^.]+$/, '').replace(/^\.+/, '')
  const base = withoutExtension.slice(0, 80) || 'image'
  return `${base}.${extension}`
}
