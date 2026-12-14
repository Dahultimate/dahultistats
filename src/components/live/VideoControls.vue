<script setup lang="ts">
// Gros boutons de la vidéo pendant la saisie : plus faciles à toucher que ceux du lecteur YouTube.
import { fr } from '@/i18n/fr'

defineProps<{ ready: boolean; playing: boolean }>()
const autoPause = defineModel<boolean>('autoPause', { required: true })
const emit = defineEmits<{ seek: [seconds: number]; toggle: []; hide: [] }>()
</script>

<template>
  <div class="controls">
    <button
      type="button"
      class="btn"
      :disabled="!ready"
      :aria-label="fr.video.back10Label"
      @click="emit('seek', -10)"
    >
      {{ fr.video.back10 }}
    </button>
    <button type="button" class="btn btn-dark" :disabled="!ready" @click="emit('toggle')">
      {{ playing ? fr.video.pause : fr.video.play }}
    </button>
    <button
      type="button"
      class="btn"
      :disabled="!ready"
      :aria-label="fr.video.forward10Label"
      @click="emit('seek', 10)"
    >
      {{ fr.video.forward10 }}
    </button>
    <button
      type="button"
      class="btn"
      :aria-pressed="autoPause"
      :title="fr.video.autoPauseHint"
      @click="autoPause = !autoPause"
    >
      {{ fr.video.autoPause }}
    </button>
    <button type="button" class="btn hide" :aria-label="fr.video.hide" @click="emit('hide')">
      <span aria-hidden="true">▴</span>
      <span class="hide-text" aria-hidden="true">{{ fr.video.hide }}</span>
    </button>
  </div>
</template>

<style scoped>
.controls {
  display: flex;
  gap: var(--space-1);
  padding: 0 var(--space-4);
}

.btn {
  flex: 1 1 auto;
  padding: 0 var(--space-2);
  font-size: 0.875rem;
}

.btn-dark {
  background: var(--ink);
  border-color: var(--ink);
  color: var(--bg);
}

.btn[aria-pressed='true'] {
  background: var(--primary);
  border-color: var(--primary);
  color: var(--primary-ink);
}

.hide {
  flex: none;
  min-width: var(--touch);
}

.hide-text {
  display: none;
}

@media (min-width: 900px) {
  .controls {
    flex-wrap: wrap;
    gap: var(--space-2);
    padding: 0;
  }

  .btn {
    flex: none;
    padding: 0 var(--space-4);
    font-size: 1rem;
  }

  .hide {
    margin-left: auto;
  }

  .hide-text {
    display: inline;
  }
}
</style>
