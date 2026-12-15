const surface = 'glass-material bg-(--glass-bg) ring ring-black/8 dark:ring-white/10 shadow-2xl'
const overlaySurface = 'bg-default ring ring-black/8 dark:ring-white/10 shadow-2xl'

export default defineAppConfig({
  colorMode: true,
  colorModeInitialValue: 'auto' as const,
  colorModeStorageKey: 'b24-calendar-color-mode',
  b24ui: {
    popover: { slots: { content: overlaySurface } },
    contextMenu: { slots: { content: overlaySurface } },
    dropdownMenu: { slots: { content: overlaySurface } },
    sidebar: { slots: { inner: surface, body: 'p-2 gap-2', footer: 'p-2 border-t border-default flex flex-wrap gap-1' } },
    modal: { slots: { content: overlaySurface } },
    tabs: { slots: { trigger: 'w-full rounded-full', list: 'rounded-full', indicator: 'rounded-full' } }
  }
})
