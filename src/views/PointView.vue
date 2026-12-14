<script setup lang="ts">
// Saisie du point : score, phase et consigne, terrain, panneau d'actions, outils et journal.
// Si le match a une vidéo, l'écran se resserre pour la laisser au-dessus (voir MatchVideoPlayer).
import { computed, watchEffect } from 'vue'
import { useRoute, useRouter } from 'vue-router'

import LiveField from '@/components/field/LiveField.vue'
import ActionLog from '@/components/live/ActionLog.vue'
import LiveActionPanel from '@/components/live/LiveActionPanel.vue'
import LiveStatus from '@/components/live/LiveStatus.vue'
import { expectedPuller } from '@/domain/lineup'
import type { Player } from '@/domain/types'
import { youtubeVideo } from '@/domain/video'
import { fr } from '@/i18n/fr'
import { useDataStore } from '@/stores/dataStore'
import { useLiveMatchStore } from '@/stores/liveMatchStore'
import { useUiStore } from '@/stores/uiStore'

const route = useRoute()
const router = useRouter()
const dataStore = useDataStore()
const live = useLiveMatchStore()
const ui = useUiStore()

live.open(String(route.params.id))
let leaving = false

// Fin du point (ou point annulé) : retour à la sélection de la ligne, avec le score en toast.
watchEffect(() => {
  if (live.point || leaving || !live.match) return
  leaving = true
  const ended = live.pointEnded
  if (ended) {
    const score = `${ended.score.us} – ${ended.score.them}`
    ui.toast(
      ended.winner === 'nous'
        ? fr.live.goalUs(live.match.equipeNom, score)
        : fr.live.goalThem(live.match.adversaire, score),
    )
    live.pointEnded = null
  }
  router.replace({ name: 'line', params: { id: route.params.id } })
})

const compact = computed(() => youtubeVideo(live.match?.video) !== null)
const linePlayers = computed(() =>
  (live.point?.ligne ?? [])
    .map(dataStore.findPlayer)
    .filter((player): player is Player => !!player),
)
const phase = computed(() => live.state?.phase ?? 'engagement')
const canGoBack = computed(() => {
  const d = live.draft
  return (
    d.pullTeam !== null ||
    d.turnMode ||
    d.defCause !== null ||
    d.spot !== null ||
    (live.step === 'pass' && d.player !== null)
  )
})

async function undo(): Promise<void> {
  const text = live.undoLastEvent()
  if (text) {
    ui.toast(fr.live.undone(text))
    return
  }
  const confirmed = await ui.confirm({
    title: fr.live.cancelPointConfirm,
    message: fr.live.cancelPointMessage,
    confirmLabel: fr.live.cancelPoint,
    danger: true,
  })
  if (confirmed) live.cancelPoint()
}
</script>

<template>
  <div v-if="live.match && live.point" class="page live" :class="{ compact }">
    <LiveStatus :compact="compact" @undo="undo" />
    <div class="workspace">
      <LiveField
        :attack-right="live.point.attaqueDroite"
        :our-name="live.match.equipeNom"
        :their-name="live.match.adversaire"
        :selected="live.selectedSpot"
        :trail="live.trail"
        :carrier-active="phase === 'attaque'"
        :disabled="!live.spotExpected"
        :attacking="phase === 'attaque' || phase === 'reprise'"
        @select="live.selectSpot"
      />
      <LiveActionPanel
        :line-players="linePlayers"
        :our-name="live.match.equipeNom"
        :their-name="live.match.adversaire"
        :expected-puller="expectedPuller(live.match)"
        :compact="compact"
      />
    </div>
    <div v-if="!compact || canGoBack" class="row tools">
      <button v-if="canGoBack" type="button" class="btn" @click="live.back">
        {{ fr.live.back }}
      </button>
      <template v-if="!compact">
        <button type="button" class="btn" @click="undo">{{ fr.live.undo }}</button>
        <button type="button" class="btn" @click="live.toggleDirection">{{ fr.live.swap }}</button>
      </template>
    </div>
    <ActionLog :events="live.point.evenements" :find-player="dataStore.findPlayer" />
  </div>
</template>

<style scoped>
.workspace {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
}

@media (min-width: 860px) {
  .workspace {
    grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
    align-items: start;
  }

  /* Avec la vidéo, la saisie n'a qu'une colonne de large. */
  .compact .workspace {
    grid-template-columns: minmax(0, 1fr);
  }
}

/* Avec la vidéo, la flèche du sens d'attaque est posée sur le terrain : une ligne de gagnée. */
.compact :deep(.live-field) {
  position: relative;
}

.compact :deep(.attack-arrow) {
  position: absolute;
  z-index: 5;
  top: 6px;
  left: 50%;
  transform: translateX(-50%);
  padding: 0 var(--space-2);
  border-radius: 6px;
  background: rgb(0 0 0 / 35%);
  color: #fff;
  font-size: 1rem;
  white-space: nowrap;
  pointer-events: none;
}

/* Téléphone avec vidéo : espacements resserrés pour garder TURN à l'écran. */
@media (max-width: 899px) {
  .compact {
    gap: var(--space-2);
    padding-top: var(--space-2);
  }

  .compact .workspace {
    gap: var(--space-2);
  }
}
</style>
