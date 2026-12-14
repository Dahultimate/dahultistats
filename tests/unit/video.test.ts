import { describe, expect, it } from 'vitest'

import { youtubeUrl, youtubeVideo } from '@/domain/video'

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

describe('vidéo à intégrer dans la saisie', () => {
  it('trouve l’identifiant et la seconde de départ dans les formes de lien courantes', () => {
    const id = 'dQw4w9WgXcQ'
    expect(youtubeVideo(`https://www.youtube.com/watch?v=${id}`)).toEqual({ id, start: 0 })
    expect(youtubeVideo(`youtu.be/${id}?t=1421`)).toEqual({ id, start: 1421 })
    expect(youtubeVideo(`https://youtube.com/watch?v=${id}&t=1h2m3s`)).toEqual({ id, start: 3723 })
    expect(youtubeVideo(`https://www.youtube.com/live/${id}?t=23m41s`)).toEqual({ id, start: 1421 })
    expect(youtubeVideo(`https://www.youtube.com/shorts/${id}`)).toEqual({ id, start: 0 })
    expect(youtubeVideo(`https://www.youtube.com/embed/${id}?start=90`)).toEqual({ id, start: 90 })
    expect(youtubeVideo(`https://youtu.be/${id}?t=abc`)).toEqual({ id, start: 0 })
  })

  it('refuse un lien YouTube qui ne désigne pas une vidéo', () => {
    expect(youtubeVideo('https://www.youtube.com/@club')).toBeNull()
    expect(youtubeVideo('https://youtu.be/abc123')).toBeNull()
    expect(youtubeVideo('https://vimeo.com/123456789')).toBeNull()
    expect(youtubeVideo(undefined)).toBeNull()
  })
})
