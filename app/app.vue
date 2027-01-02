<script setup lang="ts">
const { pageKey } = useMotionState()
const { language } = useLanguage()

useHead({
  htmlAttrs: {
    lang: language,
  },
})
</script>

<template>
  <SiteLoader />
  <NuxtLayout>
    <NuxtPage :key="pageKey" />
  </NuxtLayout>
</template>
