<script setup lang="ts">
// Haut de la saisie : score, phase du point et consigne. En mode compact (match avec vidéo), score et
// phase tiennent sur une ligne avec « Annuler » et « Inverser » en icônes, pour laisser la place à la vidéo.
import { computed } from 'vue'

import ScoreBoard from '@/components/ui/ScoreBoard.vue'
import { playerLabel } from '@/domain/eventText'
import { matchScore } from '@/domain/score'
import { fr } from '@/i18n/fr'
import { useDataStore } from '@/stores/dataStore'
import { type LiveStep, useLiveMatchStore } from '@/stores/liveMatchStore'

const props = defineProps<{ compact: boolean }>()
const emit = defineEmits<{ undo: [] }>()

const dataStore = useDataStore()
const live = useLiveMatchStore()

const score = computed(() => (live.match ? matchScore(live.match) : { us: 0, them: 0 }))
const carrier = computed(() =>
  live.state?.carrier ? dataStore.findPlayer(live.state.carrier) : undefined,
)
const banner = computed(() => {
  const phase = live.state?.phase ?? 'engagement'
  if (phase === 'engagement')
    return { text: fr.live.phaseEngagement(live.pointNumber), tone: 'neutral' }
  if (phase === 'reprise') return { text: fr.live.phaseAttackPickup, tone: 'attack' }
  if (phase === 'attaque') {
    const label = playerLabel(carrier.value)
    const text = props.compact
      ? fr.live.phaseAttackCarrierShort(label)
      : fr.live.phaseAttackCarrier(label)
    return { text, tone: 'attack' }
  }
  return { text: fr.live.phaseDefense, tone: 'defense' }
})

const INSTRUCTIONS: Record<Exclude<LiveStep, 'none'>, [string, string]> = {
  chooseTeam: [fr.live.whoPulls, ''],
  pullUs: [fr.live.pullUs, fr.live.pullUsHelp],
  pullThem: [fr.live.pullThem, fr.live.pullThemHelp],
  pickup: [fr.live.pickup, fr.live.pickupHelp],
  pass: [fr.live.pass, fr.live.passHelp],
  turnCause: [fr.live.turnCause, fr.live.turnCauseHelp],
  turnDetails: [fr.live.turnDetails, fr.live.turnDetailsHelp],
  defenseChoice: [fr.live.defenseChoice, fr.live.defenseChoiceHelp],
  defenseDetails: [fr.live.defenseDetails, fr.live.defenseDetailsHelp],
}
const instruction = computed(() => {
  if (live.goalPending) return [fr.live.goal(live.match?.equipeNom ?? ''), fr.live.goalHelp]
  return live.step === 'none' ? ['', ''] : INSTRUCTIONS[live.step]
})
</script>

<template>
  <div class="status" :class="{ compact }">
    <div v-if="compact" class="strip">
      <ScoreBoard
        compact
        :our-name="live.match?.equipeNom ?? ''"
        :their-name="live.match?.adversaire ?? ''"
        :us="score.us"
        :them="score.them"
      />
      <p class="phase" :class="banner.tone" role="status">{{ banner.text }}</p>
      <button
        type="button"
        class="btn icon"
        :aria-label="fr.live.undoLabel"
        :title="fr.live.undoLabel"
        @click="emit('undo')"
      >
        ↶
      </button>
      <button
        type="button"
        class="btn icon"
        :aria-label="fr.live.swapLabel"
        :title="fr.live.swapLabel"
        @click="live.toggleDirection"
      >
        ⇄
      </button>
    </div>
    <template v-else>
      <ScoreBoard
        :our-name="live.match?.equipeNom ?? ''"
        :their-name="live.match?.adversaire ?? ''"
        :us="score.us"
        :them="score.them"
      />
      <p class="phase" :class="banner.tone" role="status">{{ banner.text }}</p>
    </template>
    <div class="instruction">
      <p class="lead">{{ instruction[0] }}</p>
      <p v-if="instruction[1]" class="small muted">{{ instruction[1] }}</p>
    </div>
  </div>
</template>

<style scoped>
.status {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: var(--space-4);
}

.phase {
  margin: 0;
  padding: var(--space-2) var(--space-3);
  border-radius: var(--radius);
  color: #fff;
  font: 700 1.2rem var(--font-title);
  letter-spacing: 0.02em;
}

.phase.neutral {
  background: var(--phase-neutral);
}

.phase.attack {
  background: var(--phase-attack);
}

.phase.defense {
  background: var(--phase-defense);
}

/* Hauteur fixe : le terrain ne bouge pas sous le doigt quand la consigne change. */
.instruction {
  min-height: 4.6em;
}

.instruction p {
  margin: 0;
}

.lead {
  font-weight: 700;
  font-size: 1.15rem;
}

.compact {
  gap: var(--space-2);
}

.strip {
  display: flex;
  gap: 6px;
  min-height: var(--touch);
}

.strip .phase {
  flex: 1;
  min-width: 0;
  display: flex;
  align-items: center;
  padding: var(--space-1) var(--space-3);
  font-size: 1.05rem;
  line-height: 1.1;
  letter-spacing: 0;
}

.icon {
  flex: none;
  min-width: var(--touch);
  padding: 0;
  font-size: 1.3rem;
}

/* Téléphone avec vidéo : la consigne tient sur deux lignes au plus, sans l'aide. */
@media (max-width: 899px) {
  .compact .instruction {
    min-height: 2.6em;
  }

  .compact .lead {
    font-size: 1rem;
    line-height: 1.3;
  }

  .compact .small {
    display: none;
  }
}
</style>
