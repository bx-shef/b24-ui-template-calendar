<script setup lang="ts">
const { isSearchOpen, isSidebarOpen } = useCalendar()
const { draft } = useEventDraft()

const route = useRoute()

// Same query the sidebar switches on. Closing is only right below it: above,
// the model drives the desktop collapse instead
const isMobile = useMediaQuery('(max-width: 1023px)')

// Everything the menu offers takes over the screen on a phone, so it steps
// out of the way once one of them is on its way in
watch([() => route.fullPath, () => !!draft.value, isSearchOpen], () => {
  if (isMobile.value) {
    isSidebarOpen.value = false
  }
})
</script>

<template>
  <!-- Below `lg` the sidebar becomes a slideover the header opens, inset and
    cut from the same glass so it reads as the floating one sliding in rather
    than a sheet of its own. The collapsible variants leave the root to the
    gap that reserves the width, so the padding belongs to the fixed
    container, and it drops the border they hand it there: the sidebar is
    framed by its own ring, `pe-px` is the whole gap to the page -->
  <B24Sidebar
    v-model:open="isSidebarOpen"
    variant="floating"
    :menu="{ inset: true, transition: false, b24ui: { overlay: 'dark:bg-none dark:bg-black/65' } }"
    :b24ui="{ container: 'p-2 pe-px border-0', body: 'pt-1' }"
  >
    <template #header="{ close }">
      <NuxtLink
        to="/"
        aria-label="Календарь — Главная"
        class="flex items-end gap-0.5 text-highlighted outline-primary/25 focus-visible:outline-3 rounded-md"
      >
        <AppLogo class="h-8 w-auto shrink-0" />
        <span class="text-xl font-bold text-highlighted">Календарь</span>
      </NuxtLink>

      <div class="ms-auto flex items-center gap-1.5">
        <NewEventMenu />

        <B24Button
          icon="i-bx24-outline-cross-l"
          color="air-secondary-no-accent"
          variant="soft"
          size="sm"
          aria-label="Закрыть меню"
          class="lg:hidden"
          @click="close"
        />
      </div>
    </template>

    <B24Button
      icon="i-bx24-outline-search"
      color="air-secondary-no-accent"
      variant="soft"
      label="Поиск"
      @click="isSearchOpen = true"
    >
      <template #trailing>
        <span class="hidden lg:flex items-center gap-0.5 ms-auto">
          <B24Kbd
            value="meta"
            variant="soft"
          />
          <B24Kbd
            value="k"
            variant="soft"
          />
        </span>
      </template>
    </B24Button>

    <CalendarList />

    <B24Separator class="mt-auto" />

    <CalendarMini />

    <template #footer>
      <UserMenu />
      <TemplateTools />
    </template>
  </B24Sidebar>
</template>
