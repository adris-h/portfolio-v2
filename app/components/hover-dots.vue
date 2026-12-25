<script setup lang="ts">
const props = withDefaults(defineProps<{
  count?: number
}>(), {
  count: 11,
})

const LARGEST_DOT_SIZE_IN_PIXELS = 6
const SMALLEST_DOT_SIZE_IN_PIXELS = 1
const DELAY_PER_STEP_IN_MILLISECONDS = 25

const dotIndexes = computed(() => {
  const indexes: number[] = []
  for (let index = 0; index < props.count; index = index + 1) {
    indexes.push(index)
  }
  return indexes
})

function getDistanceFromMiddle(dotIndex: number): number {
  const middleIndex = (props.count - 1) / 2
  return Math.abs(dotIndex - middleIndex)
}

function getDotStyle(dotIndex: number) {
  const distanceFromMiddle = getDistanceFromMiddle(dotIndex)
  const size = Math.max(LARGEST_DOT_SIZE_IN_PIXELS - distanceFromMiddle, SMALLEST_DOT_SIZE_IN_PIXELS)

  return {
    width: `${size}px`,
    height: `${size}px`,
    transitionDelay: `${distanceFromMiddle * DELAY_PER_STEP_IN_MILLISECONDS}ms`,
  }
}
</script>

<template>
  <span class="pointer-events-none flex items-center gap-1" aria-hidden="true">
    <span
        v-for="dotIndex in dotIndexes"
        :key="dotIndex"
        class="scale-0 rounded-full bg-accent transition-transform duration-300 group-hover:scale-100"
        :style="getDotStyle(dotIndex)"
    />
  </span>
</template>
