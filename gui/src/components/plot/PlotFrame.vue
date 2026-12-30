<!--
  Fills the width in the proportions of 'data', and gives the slot that size in
  pixels, as Plotly needs. The height is set by padding rather than JavaScript,
  so a plot that toggles a scrollbar cannot flip between two sizes
  ('aspect-ratio' is not in Chromium 69)
-->
<template>
  <div class="plot-frame" :style="{ paddingTop: `${ratio * 100}%` }">
    <div ref="content" class="plot-frame__content">
      <slot v-if="width > 0" :width="width" :height="height" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useDebounceFn, useElementSize } from '@vueuse/core'
import { computed, ref, watch } from 'vue'
import { heightToWidth } from './preview'

const resizeSettleDelay = 100

const props = defineProps<{ data?: number[][] | null }>()

const ratio = computed(() => heightToWidth(props.data))

const content = ref<HTMLElement | null>(null)
const { width: available } = useElementSize(content)

// Plots are slow to redraw, so a resize is only followed once it has settled
const width = ref(0)
function follow(): void {
  width.value = Math.floor(available.value)
}
const followOnceSettled = useDebounceFn(follow, resizeSettleDelay)
watch(available, () => (width.value === 0 ? follow() : followOnceSettled()))

const height = computed(() => Math.floor(width.value * ratio.value))
</script>

<style lang="scss" scoped>
.plot-frame {
  position: relative;
  // Clips the plot until it has followed a resize
  overflow: hidden;

  &__content {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
  }
}
</style>
