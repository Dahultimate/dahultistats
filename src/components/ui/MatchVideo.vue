<script setup lang="ts">
// Vidéo YouTube d'un match (page du match) : lien, ajout, modification ou retrait.
import { computed, ref } from 'vue'

import type { Match } from '@/domain/types'
import { youtubeUrl } from '@/domain/video'
import { fr } from '@/i18n/fr'
import { useDataStore } from '@/stores/dataStore'
import { useUiStore } from '@/stores/uiStore'

const props = defineProps<{ match: Match }>()
const dataStore = useDataStore()
const ui = useUiStore()

const url = computed(() => youtubeUrl(props.match.video))
const editing = ref(false)
const draft = ref('')
const error = ref('')

function edit(): void {
  draft.value = props.match.video ?? ''
  error.value = ''
  editing.value = true
}

function save(): void {
  const video = youtubeUrl(draft.value)
  if (draft.value.trim() && !video) {
    error.value = fr.video.invalid
    return
  }
  dataStore.setMatchVideo(props.match.id, video)
  editing.value = false
  ui.toast(video ? fr.video.saved : fr.video.removed)
}
</script>

<template>
  <form v-if="editing" class="stack" novalidate @submit.prevent="save">
    <label class="form-field">
      <span>{{ fr.video.label }}</span>
      <input
        v-model="draft"
        type="url"
        inputmode="url"
        autocomplete="off"
        :placeholder="fr.video.placeholder"
      />
      <span class="small muted">{{ fr.video.hint }}</span>
    </label>
    <p v-if="error" class="error" role="alert">{{ error }}</p>
    <div class="row">
      <button type="submit" class="btn btn-primary">{{ fr.common.save }}</button>
      <button type="button" class="btn" @click="editing = false">{{ fr.common.cancel }}</button>
    </div>
  </form>
  <div v-else class="row">
    <a v-if="url" :href="url" class="btn" target="_blank" rel="noopener noreferrer">
      {{ fr.video.watch }} <span class="visually-hidden">{{ fr.video.newTab }}</span>
    </a>
    <button type="button" class="btn" @click="edit">
      {{ url ? fr.video.edit : fr.video.add }}
    </button>
  </div>
</template>
