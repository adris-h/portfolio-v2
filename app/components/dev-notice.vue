<script setup lang="ts">
const { messages } = useLanguage()
</script>

<template>
  <p class="pointer-events-none fixed right-0 bottom-0 z-30 flex items-center gap-2 rounded-tl-md bg-text px-3 py-1.5 text-xs text-background md:text-sm">
    <span class="size-2 animate-blink rounded-full bg-accent motion-reduce:animate-none" aria-hidden="true" />
    {{ messages.devNotice.text }}
  </p>
</template>
