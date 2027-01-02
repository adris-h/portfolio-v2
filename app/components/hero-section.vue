<script setup lang="ts">
const { messages } = useLanguage()
</script>

<template>
  <section class="relative z-10 flex h-screen w-full flex-col items-center justify-center gap-2 px-4 pt-16 text-center">
    <small v-parallax="-4" class="text-base text-muted md:text-[min(1.667vw,3.3vh)]">
      {{ messages.hero.subtitle }}
    </small>
    <h1
        v-parallax="3"
        data-hero-title
        class="text-[3.5rem] leading-[0.79] text-text md:text-[min(6.667vw,13vh)]"
    >
      Adris Han
    </h1>
    <p v-parallax="5" class="text-base text-subtle md:text-[min(1.667vw,3.3vh)]">
      {{ messages.hero.descriptionFirstLine }}<br>
      {{ messages.hero.descriptionSecondLine }}
    </p>
  </section>
</template>
