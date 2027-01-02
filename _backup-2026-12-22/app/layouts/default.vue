<script setup lang="ts">

  const cols = ref(0)
  const rows = ref(0)

  onMounted(() => {
    cols.value = Math.ceil(window.innerWidth / (20*2))
    rows.value = Math.ceil(window.innerHeight / (20*2))
  })


</script>
<template>
  <div class="main-layout w-full min-h-[100vh] bg-background relative overflow-x-clip">
    <NavBar />
    <div
        class="fixed inset-0 grid border-t border-l z-0 border-faint"
        :style="{
        gridTemplateColumns: `repeat(${cols}, 2rem)`,
        gridTemplateRows: `repeat(${rows}, 2rem)`,
      }"
    >
      <div
          v-for="i in cols * rows"
          :key="i"
          class="border-r border-b border border-faint w-full h-full"
      />
    </div>
    <slot  />
  </div>
</template>

