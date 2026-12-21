<script setup>
defineProps({ full: Boolean })
</script>

<template>
  <svg class="assistant-mark" :viewBox="full ? '16 1 68 87' : '20 2 60 47'" aria-hidden="true" focusable="false">
    <use :href="full ? '#assistant-robot-figure' : '#assistant-robot-face'" />
  </svg>
</template>

<style scoped>
.assistant-mark { display: block; flex-shrink: 0; }
</style>
