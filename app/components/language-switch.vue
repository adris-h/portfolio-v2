<script setup lang="ts">
const { language, messages, toggleLanguage } = useLanguage()

function getLanguageClass(buttonLanguage: string): string {
  if (language.value === buttonLanguage) {
    return 'text-background'
  }
  return 'text-subtle'
}
</script>

<template>
  <button
      type="button"
      class="flex cursor-pointer items-center gap-1 transition-colors duration-300 hover:text-accent"
      :aria-label="messages.language.switchLabel"
      @click="toggleLanguage"
  >
    <span class="transition-colors duration-300" :class="getLanguageClass('en')">EN</span>
    <span class="text-subtle">/</span>
    <span class="transition-colors duration-300" :class="getLanguageClass('cs')">CZ</span>
  </button>
</template>
