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
