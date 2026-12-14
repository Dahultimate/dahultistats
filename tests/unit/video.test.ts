import { describe, expect, it } from 'vitest'

import { youtubeUrl } from '@/domain/video'

describe('lien de la vidéo YouTube d’un match', () => {
  it('accepte les liens YouTube, avec ou sans https://', () => {
    expect(youtubeUrl('https://www.youtube.com/watch?v=abc123')).toBe(
      'https://www.youtube.com/watch?v=abc123',
    )
    expect(youtubeUrl('  https://youtu.be/abc123?t=42 ')).toBe('https://youtu.be/abc123?t=42')
    expect(youtubeUrl('youtu.be/abc123')).toBe('https://youtu.be/abc123')
    expect(youtubeUrl('m.youtube.com/watch?v=abc123')).toBe('https://m.youtube.com/watch?v=abc123')
  })

  it('refuse les autres sites, les liens dangereux et les valeurs vides', () => {
    expect(youtubeUrl('https://vimeo.com/123')).toBeNull()
    expect(youtubeUrl('https://youtube.com.example.org/watch?v=abc')).toBeNull()
    expect(youtubeUrl('javascript:alert(1)')).toBeNull()
    expect(youtubeUrl('ftp://youtube.com/x')).toBeNull()
    expect(youtubeUrl('pas un lien')).toBeNull()
    expect(youtubeUrl('')).toBeNull()
    expect(youtubeUrl(undefined)).toBeNull()
    expect(youtubeUrl(42)).toBeNull()
  })
})
