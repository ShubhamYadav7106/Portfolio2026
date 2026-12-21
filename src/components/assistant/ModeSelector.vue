<script setup>
import { ref, watch } from 'vue'
import { BriefcaseIcon, SparklesIcon } from '@heroicons/vue/24/outline'
const props = defineProps({ modelValue: { type: String, required: true } })
const emit = defineEmits(['update:modelValue'])
const slidingTo = ref(null)

function selectMode(mode) {
  if (mode === props.modelValue) return
  slidingTo.value = mode
  emit('update:modelValue', mode)
}

watch(() => props.modelValue, mode => {
  if (mode !== slidingTo.value) slidingTo.value = null
})
</script>

<template>
  <fieldset class="mode-selector" :class="{ 'mode-selector--general': modelValue === 'general', 'mode-selector--sliding': modelValue === slidingTo }">
    <legend class="sr-only">Assistant mode</legend>
    <label class="mode-option">
      <input type="radio" name="assistant-mode" value="recruiter" :checked="modelValue === 'recruiter'" @change="selectMode('recruiter')" />
      <span><BriefcaseIcon aria-hidden="true" />Recruiter</span>
    </label>
    <label class="mode-option">
      <input type="radio" name="assistant-mode" value="general" :checked="modelValue === 'general'" @change="selectMode('general')" />
      <span><SparklesIcon aria-hidden="true" />General AI</span>
    </label>
  </fieldset>
</template>

<style scoped>
.mode-selector { position: relative; display: flex; width: 100%; gap: 4px; min-width: 0; margin: 12px 0 0; padding: 4px; border: 1px solid var(--ask-border); border-radius: 12px; background: var(--ask-soft); }
.mode-selector::before {
  content: '';
  position: absolute;
  inset: 4px auto 4px 4px;
  width: calc((100% - 12px) / 2);
  border: 1px solid var(--ask-ring);
  border-radius: 8px;
  background: var(--ask-tint);
  pointer-events: none;
}
.mode-selector--general::before { transform: translateX(calc(100% + 4px)); }
.mode-selector--sliding::before { transition: transform 280ms cubic-bezier(.22, 1, .36, 1); }
.mode-option { position: relative; flex: 1; min-width: 0; cursor: pointer; }
.mode-option input { position: absolute; opacity: 0; width: 1px; height: 1px; }
.mode-option > span { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 36px; border: 1px solid transparent; border-radius: 8px; color: var(--ask-muted); font-size: 13px; font-weight: 500; white-space: nowrap; transition: background .16s ease, color .16s ease; }
.mode-option svg { width: 16px; height: 16px; flex-shrink: 0; }
.mode-option input:checked + span { color: var(--ask-link); font-weight: 600; }
.mode-option input:focus-visible + span { outline: 2px solid var(--ask-accent-light); outline-offset: 2px; }
@media (max-width: 639px) { .mode-selector { margin-top: 8px; } .mode-option > span { min-height: 36px; } }
@media (max-width: 359px) { .mode-option > span { font-size: 11px; gap: 4px; } }
@media (max-height: 500px) { .mode-selector { margin-top: 8px; } .mode-option > span { min-height: 32px; } }
@media (prefers-reduced-motion: reduce) { .mode-selector::before, .mode-option > span { transition: none; } }
</style>
