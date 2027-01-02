<script setup lang="ts">
const { messages } = useLanguage()

const email = 'adrianahanouskova2007@gmail.com'
const emailLink = `mailto:${email}`

const socials = [
  { label: 'LinkedIn', url: '#' },
  { label: 'Github', url: '#' },
  { label: 'Instagram', url: '#' },
  { label: 'Behance', url: '#' },
]
</script>

<template>
  <footer id="contact" class="relative z-10 h-[70vh] w-full overflow-hidden bg-background text-text">
    <div class="relative mx-auto flex max-w-[60rem] flex-col items-center px-6 pt-24 pb-16 md:pt-32">
      <p v-reveal class="text-sm text-subtle">{{ messages.contact.label }}</p>

      <a
          v-parallax="-2"
          v-reveal
          :href="emailLink"
          class="mt-2 text-center text-[clamp(1.25rem,3.2vw,2.75rem)] leading-normal break-all hover:translate-x-0.5"
      >
        {{ email }}
      </a>

      <ul v-parallax="1" v-reveal class="mt-6 flex flex-wrap justify-center gap-3">
        <li v-for="social in socials" :key="social.label">
          <a
              :href="social.url"
              class="grid overflow-hidden rounded-md text-sm text-background duration-750 ease-[cubic-bezier(.19,1,.22,1)] [--clip-l:100%] [transition-property:--clip-l,scale] hover:[--clip-l:0%] hover:scale-[1.05] focus-visible:[--clip-l:0%] motion-reduce:transition-none"
          >
            <span class="col-start-1 row-start-1 flex items-center gap-2 bg-text px-2 py-1 [clip-path:inset(0_calc(100%-var(--clip-l))_0_0)]">
              <span class="size-3 rounded-xl border border-background" />
              {{ social.label }}
            </span>
            <span class="col-start-1 row-start-1 flex items-center gap-2 bg-accent px-2 py-1 [clip-path:inset(0_0_0_var(--clip-l))]" aria-hidden="true">
              <span class="size-3 rounded-xl border border-background" />
              {{ social.label }}
            </span>
          </a>
        </li>
      </ul>

      <div v-parallax="-3" class="pointer-events-none mt-16 h-[18rem] w-full md:h-[28rem]" aria-hidden="true" />
    </div>
  </footer>
</template>
