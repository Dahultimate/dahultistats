<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted } from 'vue'
import { useRoute } from 'vue-router'

import MatchVideoPlayer from '@/components/live/MatchVideoPlayer.vue'
import AppHeader from '@/components/ui/AppHeader.vue'
import ConfirmDialog from '@/components/ui/ConfirmDialog.vue'
import JsonFallbackDialog from '@/components/ui/JsonFallbackDialog.vue'
import ToastMessage from '@/components/ui/ToastMessage.vue'
import { youtubeUrl, youtubeVideo } from '@/domain/video'
import { useDataStore } from '@/stores/dataStore'

const route = useRoute()
const dataStore = useDataStore()

// Avertissement du navigateur si des modifications ne sont pas exportées (sauf données d'exemple).
function warnBeforeLeaving(event: BeforeUnloadEvent): void {
  if (!dataStore.dirty || dataStore.isSample) return
  event.preventDefault()
  event.returnValue = ''
}

// Vidéo du match pendant la saisie : hors des vues, pour continuer d'un point à l'autre.
const liveVideo = computed(() => {
  if (route.name !== 'line' && route.name !== 'point') return null
  const match = dataStore.findMatch(String(route.params.id))
  const video = youtubeVideo(match?.video)
  const url = youtubeUrl(match?.video)
  return match && video && url ? { matchId: match.id, video, url } : null
})

onMounted(() => window.addEventListener('beforeunload', warnBeforeLeaving))
onBeforeUnmount(() => window.removeEventListener('beforeunload', warnBeforeLeaving))
</script>

<template>
  <AppHeader v-if="route.name !== 'open'" />
  <main :class="{ 'with-video': liveVideo }">
    <MatchVideoPlayer v-if="liveVideo" :key="liveVideo.matchId" v-bind="liveVideo" />
    <RouterView />
  </main>
  <ToastMessage />
  <ConfirmDialog />
  <JsonFallbackDialog />
</template>

<style scoped>
/* Ordinateur : vidéo à gauche, saisie à droite. */
@media (min-width: 900px) {
  .with-video {
    max-width: 1320px;
    margin: 0 auto;
    display: grid;
    grid-template-columns: minmax(0, 1.1fr) minmax(0, 1fr);
    align-items: start;
  }
}
</style>
