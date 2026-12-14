<script lang="ts">
import { ref } from 'vue'

// Gardés le temps de la séance : position de la vidéo de chaque match, et réglage de la pause auto.
const lastTime = new Map<string, number>()
const autoPause = ref(true)
</script>

<script setup lang="ts">
// Vidéo du match pendant la saisie (sélection de la ligne et saisie du point) : masquée au départ,
// chargée depuis YouTube au premier « Afficher », pilotée par de gros boutons.
import { computed, nextTick, onBeforeUnmount, watch } from 'vue'

import type { YouTubeVideo } from '@/domain/video'
import { fr } from '@/i18n/fr'
import { createVideoPlayer, type VideoPlayer } from '@/services/youtubeService'
import { useLiveMatchStore } from '@/stores/liveMatchStore'

import VideoControls from './VideoControls.vue'

const props = defineProps<{ matchId: string; video: YouTubeVideo; url: string }>()

const live = useLiveMatchStore()
const frame = ref<HTMLElement | null>(null)
const shown = ref(false)
const status = ref<'idle' | 'loading' | 'ready' | 'error'>('idle')
const playing = ref(false)
const ready = computed(() => status.value === 'ready')
let player: VideoPlayer | null = null
let pausedByEntry = false
let unmounted = false

async function show(): Promise<void> {
  shown.value = true
  if (status.value !== 'idle' && status.value !== 'error') return
  status.value = 'loading'
  await nextTick()
  if (!frame.value) return
  const host = document.createElement('div')
  frame.value.replaceChildren(host)
  const start = lastTime.get(props.matchId) ?? props.video.start
  try {
    player = await createVideoPlayer(
      host,
      { ...props.video, start },
      {
        onReady: () => (status.value = 'ready'),
        onPlayingChange: (value) => (playing.value = value),
        onError: () => (status.value = 'error'),
      },
    )
    if (unmounted) player.destroy()
  } catch {
    status.value = 'error'
  }
}

function hide(): void {
  player?.pause()
  shown.value = false
}

function togglePlay(): void {
  pausedByEntry = false
  if (playing.value) player?.pause()
  else player?.play()
}

// Pause auto : la vidéo attend pendant que le coach saisit une action, puis repart.
watch(
  () => live.entryInProgress,
  (busy) => {
    if (!player || !ready.value || !autoPause.value) return
    if (busy && playing.value) {
      player.pause()
      pausedByEntry = true
    } else if (!busy && pausedByEntry) {
      pausedByEntry = false
      player.play()
    }
  },
)

onBeforeUnmount(() => {
  unmounted = true
  if (ready.value && player) lastTime.set(props.matchId, player.currentTime())
  player?.destroy()
})
</script>

<template>
  <section class="match-video" :aria-label="fr.video.player">
    <div v-if="!shown" class="bar">
      <button type="button" class="btn show" aria-expanded="false" @click="show">
        <span class="show-icon" aria-hidden="true">▶</span>
        <span class="show-text">
          <span>{{ fr.video.show }}</span>
          <small>{{ fr.video.showHint }}</small>
        </span>
        <span aria-hidden="true">▾</span>
      </button>
    </div>
    <div v-show="shown" ref="frame" class="frame"></div>
    <p v-if="shown && status === 'error'" class="error" role="alert">
      {{ fr.video.loadError }}
      <a :href="url" target="_blank" rel="noopener noreferrer">{{ fr.video.openOnYouTube }}</a>
    </p>
    <VideoControls
      v-show="shown"
      v-model:auto-pause="autoPause"
      :ready="ready"
      :playing="playing"
      @seek="player?.seekBy($event)"
      @toggle="togglePlay"
      @hide="hide"
    />
  </section>
</template>

<style scoped>
.match-video {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-2);
}

.bar,
.error {
  padding: var(--space-2) var(--space-4) 0;
}

.show {
  width: 100%;
  min-height: 56px;
  justify-content: flex-start;
  gap: var(--space-3);
  text-align: left;
}

.show-icon {
  color: var(--primary);
  font-size: 1.3rem;
}

.show-text {
  flex: 1;
  display: grid;
}

.show-text small {
  font-weight: 400;
  color: var(--ink-muted);
}

/* YouTube demande un lecteur d'au moins 200 × 200 px. */
.frame {
  aspect-ratio: 16 / 9;
  min-height: 200px;
  background: #000;
}

.frame :deep(iframe) {
  display: block;
  width: 100%;
  height: 100%;
  border: 0;
}

.error {
  margin: 0;
  color: var(--danger);
}

/* Ordinateur : la vidéo reste visible à gauche pendant qu'on fait défiler la saisie. */
@media (min-width: 900px) {
  .match-video {
    position: sticky;
    top: var(--header-height);
    padding: var(--space-4) 0 var(--space-4) var(--space-4);
  }

  .bar,
  .error {
    padding: 0;
  }

  .frame {
    border-radius: var(--radius);
    overflow: hidden;
  }
}
</style>
