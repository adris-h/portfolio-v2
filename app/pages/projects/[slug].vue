<script setup lang="ts">
const route = useRoute()
const { messages } = useLanguage()

const { data: project } = await useAsyncData(route.path, () => {
  if (import.meta.server || import.meta.dev) {
    return queryCollection('projects').path(route.path).first()
  }
  return Promise.resolve(null)
})

if (project.value === null || project.value === undefined) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Project not found',
    fatal: true,
  })
}

useSeoMeta({
  title: project.value.title,
  description: project.value.description,
})

const siteLabel = computed(() => {
  if (project.value === null || project.value === undefined) {
    return ''
  }
  if (project.value.site !== undefined) {
    return project.value.site
  }
  if (project.value.url !== undefined) {
    return project.value.url
  }
  return ''
})
</script>

<template>
  <article v-if="project" class="relative z-10 mx-auto max-w-4xl px-8 pt-32 pb-24 text-text">
    <NuxtLink to="/#work" class="text-muted duration-300 hover:text-accent">{{ messages.projects.back }}</NuxtLink>
    <h1 class="mt-4 flex items-start gap-2 text-6xl">
      {{ project.title }}
      <span class="text-xl text-muted">[{{ project.year }}]</span>
    </h1>
    <ul class="mt-4 flex flex-wrap gap-2">
      <li v-for="tag in project.tags" :key="tag" class="rounded bg-text px-1.5 py-0.5 text-background">{{ tag }}</li>
      <li v-if="project.url">
        <a :href="project.url" target="_blank" rel="noopener" class="rounded bg-accent px-1.5 py-0.5 text-background">
          {{ siteLabel }}
        </a>
      </li>
    </ul>
    <ContentRenderer
        :value="project"
        class="mt-8 text-lg leading-relaxed [&_a]:text-accent [&_h2]:mt-[1.5em] [&_h2]:mb-[0.5em] [&_h2]:text-[2rem] [&_img]:my-[1em] [&_img]:w-full [&_p]:mb-[1em]"
    />
  </article>
</template>
