<script setup lang="ts">
// Vidéos YouTube des matchs retenus par les filtres (statistiques globales, fiche joueur).
import { computed } from 'vue'

import { sortMatchesByDate } from '@/domain/filters'
import { formatShortDate } from '@/domain/format'
import type { Match } from '@/domain/types'
import { youtubeUrl } from '@/domain/video'
import { fr } from '@/i18n/fr'

const props = defineProps<{ matches: readonly Match[] }>()

const links = computed(() =>
  sortMatchesByDate(props.matches).flatMap((match) => {
    const url = youtubeUrl(match.video)
    const label = `${formatShortDate(match.date)} · ${match.equipeNom} – ${match.adversaire}`
    return url ? [{ id: match.id, url, label }] : []
  }),
)
</script>

<template>
  <section v-if="links.length > 0" class="card stack">
    <h3>{{ fr.video.listTitle }}</h3>
    <ul class="links">
      <li v-for="link in links" :key="link.id">
        <a :href="link.url" target="_blank" rel="noopener noreferrer">
          ▶ {{ link.label }} <span class="visually-hidden">{{ fr.video.newTab }}</span>
        </a>
      </li>
    </ul>
  </section>
</template>

<style scoped>
h3 {
  margin: 0;
}

.links {
  margin: 0;
  padding: 0;
  list-style: none;
  display: grid;
  gap: var(--space-2);
}

.links a {
  display: inline-flex;
  align-items: center;
  min-height: var(--touch);
}
</style>
