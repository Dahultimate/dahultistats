// Lecteur YouTube officiel (IFrame Player API), intégré à la saisie. Rien n'est demandé à YouTube
// tant que le coach n'a pas choisi d'afficher la vidéo : le script n'est chargé qu'à ce moment-là.

import type { YouTubeVideo } from '@/domain/video'

const API_URL = 'https://www.youtube.com/iframe_api'
/** Valeur de YT.PlayerState.PLAYING. */
const PLAYING = 1

interface YTPlayer {
  playVideo?(): void
  pauseVideo?(): void
  seekTo?(seconds: number, allowSeekAhead: boolean): void
  getCurrentTime?(): number
  destroy?(): void
}

interface YTApi {
  Player: new (host: HTMLElement, options: object) => YTPlayer
}

declare global {
  interface Window {
    YT?: YTApi
    onYouTubeIframeAPIReady?: () => void
  }
}

let api: Promise<YTApi> | null = null

function loadApi(): Promise<YTApi> {
  api ??= new Promise<YTApi>((resolve, reject) => {
    if (window.YT?.Player) return resolve(window.YT)
    window.onYouTubeIframeAPIReady = () => resolve(window.YT as YTApi)
    const script = document.createElement('script')
    script.src = API_URL
    script.onerror = () => {
      api = null
      script.remove()
      reject(new Error('YouTube injoignable'))
    }
    document.head.append(script)
  })
  return api
}

export interface VideoPlayer {
  play(): void
  pause(): void
  seekBy(seconds: number): void
  currentTime(): number
  destroy(): void
}

export interface VideoPlayerEvents {
  onReady(): void
  onPlayingChange(playing: boolean): void
  onError(): void
}

/** Remplace `host` par le lecteur ; échoue si le script de YouTube ne se charge pas. */
export async function createVideoPlayer(
  host: HTMLElement,
  video: YouTubeVideo,
  events: VideoPlayerEvents,
): Promise<VideoPlayer> {
  const YT = await loadApi()
  const player = new YT.Player(host, {
    host: 'https://www.youtube-nocookie.com',
    videoId: video.id,
    width: '100%',
    height: '100%',
    // playsinline : pas de plein écran forcé sur iPhone ; rel : vidéos suggérées de la même chaîne.
    playerVars: { playsinline: 1, rel: 0, start: Math.floor(video.start) },
    events: {
      onReady: events.onReady,
      onStateChange: (event: { data: number }) => events.onPlayingChange(event.data === PLAYING),
      onError: events.onError,
    },
  })
  // Les méthodes n'existent qu'une fois le lecteur prêt : d'où les appels facultatifs.
  const currentTime = () => player.getCurrentTime?.() ?? 0
  return {
    play: () => player.playVideo?.(),
    pause: () => player.pauseVideo?.(),
    seekBy: (seconds) => player.seekTo?.(Math.max(0, currentTime() + seconds), true),
    currentTime,
    destroy: () => player.destroy?.(),
  }
}
