<script setup lang="ts">
const props = defineProps<{
  text: string
}>()

const DELAY_PER_LETTER_IN_MILLISECONDS = 30

const letters = computed(() => {
  return props.text.split('')
})

function getLetterStyle(letterIndex: number) {
  return {
    transitionDelay: `${letterIndex * DELAY_PER_LETTER_IN_MILLISECONDS}ms`,
  }
}
</script>

<template>
  <span
      v-for="(letter, letterIndex) in letters"
      :key="letterIndex"
      class="inline-block whitespace-pre duration-300 group-hover:-translate-x-2 group-hover:scale-110 group-hover:text-accent"
      :style="getLetterStyle(letterIndex)"
  >{{ letter }}</span>
</template>
