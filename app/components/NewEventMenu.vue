<script setup lang="ts">
// Floating, it is the phone toolbar's button down in the corner, opening
// upwards from there
const props = defineProps<{
  floating?: boolean
}>()

const { createAtAnchor, createFromQuick } = useEventDraft()

const open = ref(false)
const text = ref('')
const loading = ref(false)

// A ghost's form takes the focus as it opens, and the focus this menu hands
// back to its button as it closes would take it straight out again: a form
// losing the focus is dismissed, and dismissing a draft's form saves it
let handedOff = false

const content = computed(() => ({
  side: props.floating ? 'top' : 'bottom',
  align: props.floating ? 'end' : 'start',
  alignOffset: props.floating ? 0 : -14,
  onCloseAutoFocus: (event: Event) => {
    if (handedOff) {
      event.preventDefault()
      handedOff = false
    }
  }
}) as const)

function handOff(create: () => Promise<void>) {
  handedOff = true
  open.value = false

  return create()
}

async function onSubmit() {
  const phrase = text.value.trim()
  if (!phrase || loading.value) {
    return
  }

  loading.value = true

  try {
    const quick = await parseQuickEvent(phrase)

    text.value = ''

    await handOff(() => createFromQuick(quick, phrase))
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <B24Popover
    v-model:open="open"
    :content="content"
    :b24ui="{ content: 'p-2 w-72 max-w-[calc(100vw-1rem)]' }"
  >
    <B24Tooltip text="Новое событие">
      <B24Button
        icon="i-bx24-outline-plus-l"
        size="sm"
        aria-label="Новое событие"
        class="pointer-coarse:min-h-9 pointer-coarse:min-w-9"
      />
    </B24Tooltip>

    <template #content>
      <B24Button
        icon="i-bx24-outline-add-event"
        label="Новое событие"
        color="air-secondary-no-accent"
        variant="ghost"
        block
        class="justify-start"
        @click="handOff(createAtAnchor)"
      >
        <template #trailing>
          <B24Kbd
            value="n"
            variant="soft"
            class="ms-auto"
          />
        </template>
      </B24Button>

      <B24Separator class="my-2" />

      <form @submit.prevent="onSubmit">
        <B24FormField
          label="Быстрое событие"
          class="px-1 pb-1"
        >
          <B24Input
            v-model="text"
            placeholder="Замер завтра в 15:00"
            :loading="loading"
            :maxlength="100"
            autofocus
            class="w-full"
          />
        </B24FormField>
      </form>
    </template>
  </B24Popover>
</template>
