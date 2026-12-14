// Lien vers la vidéo YouTube d'un match : seul un lien http(s) vers YouTube est enregistré ou affiché,
// y compris pour un fichier importé (aucun lien « javascript: » ou vers un autre site).

const YOUTUBE_HOSTS = ['youtube.com', 'www.youtube.com', 'm.youtube.com', 'youtu.be']

/** Lien YouTube complet et sûr, ou null. « youtu.be/… » collé sans « https:// » est accepté. */
export function youtubeUrl(value: unknown): string | null {
  if (typeof value !== 'string' || !value.trim()) return null
  const text = value.trim()
  try {
    const url = new URL(/^[a-z][a-z0-9+.-]*:/i.test(text) ? text : `https://${text}`)
    const safe = ['https:', 'http:'].includes(url.protocol) && YOUTUBE_HOSTS.includes(url.hostname)
    return safe ? url.href : null
  } catch {
    return null
  }
}

export interface YouTubeVideo {
  /** Identifiant à 11 caractères de la vidéo. */
  id: string
  /** Seconde de départ, lue dans « t= » ou « start= » (« 1421 », « 23m41s »…). */
  start: number
}

/** Vidéo à intégrer dans le lecteur de la saisie, ou null si le lien ne désigne pas une vidéo. */
export function youtubeVideo(value: unknown): YouTubeVideo | null {
  const href = youtubeUrl(value)
  if (!href) return null
  const url = new URL(href)
  const id =
    url.hostname === 'youtu.be'
      ? url.pathname.split('/')[1]
      : (url.searchParams.get('v') ?? url.pathname.match(/^\/(?:embed|shorts|live)\/([^/]+)/)?.[1])
  if (!id || !/^[\w-]{11}$/.test(id)) return null
  const time = (url.searchParams.get('t') ?? url.searchParams.get('start') ?? '').match(
    /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/,
  )
  const [hours, minutes, seconds] = (time?.slice(1) ?? []).map((part) => Number(part ?? 0))
  return { id, start: (hours ?? 0) * 3600 + (minutes ?? 0) * 60 + (seconds ?? 0) }
}
