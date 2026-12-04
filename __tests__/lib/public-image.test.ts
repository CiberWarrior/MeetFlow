import { detectPublicImage, publicImageStorageName } from '@/lib/public-image'

describe('public image uploads', () => {
  it('recognises raster signatures and ignores the file name', () => {
    expect(detectPublicImage(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toEqual({
      contentType: 'image/png',
      extension: 'png',
    })
    expect(detectPublicImage(Uint8Array.from([0xff, 0xd8, 0xff, 0x00]))).toEqual({
      contentType: 'image/jpeg',
      extension: 'jpg',
    })
    expect(detectPublicImage(Uint8Array.from([0x47, 0x49, 0x46, 0x38, 0x39, 0x61]))).toEqual({
      contentType: 'image/gif',
      extension: 'gif',
    })
    const webp = new Uint8Array(12)
    webp.set([0x52, 0x49, 0x46, 0x46], 0)
    webp.set([0x57, 0x45, 0x42, 0x50], 8)
    expect(detectPublicImage(webp)).toEqual({
      contentType: 'image/webp',
      extension: 'webp',
    })
  })

  it('rejects SVG, HTML, and a renamed raster file that is not actually an image', () => {
    const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>')
    expect(detectPublicImage(svg)).toBeNull()
    expect(detectPublicImage(new TextEncoder().encode('<html></html>'))).toBeNull()
    expect(detectPublicImage(Uint8Array.from([0x89, 0x50, 0x4e]))).toBeNull()
  })

  it('stores a safe extension instead of the uploaded one', () => {
    expect(publicImageStorageName('logo.svg', 'png')).toBe('logo.png')
    expect(publicImageStorageName('../logo html', 'jpg')).toBe('image.jpg')
    expect(publicImageStorageName('', 'webp')).toBe('image.webp')
  })
})
