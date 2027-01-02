<template>
  <div class="relative min-h-screen w-full overflow-x-clip bg-background">
    <NavBar />
    <AboutCard />
    <CvPopup />
    <DevNotice />
    <MotionToggle />
    <div class="grid-lines fixed inset-0 z-0 bg-size-[2rem_2rem] text-faint [--grid-line:2px]" />
    <slot />
  </div>
</template>
