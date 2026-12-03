<template>
  <floating-tooltip placement="bottom">
    <v-btn
      icon="$help"
      variant="text"
      size="small"
      density="comfortable"
      :color="color"
      aria-label="Help"
    />
    <template #popper>
      <slot />
    </template>
  </floating-tooltip>
</template>

<script setup lang="ts">
import type { Color } from '@/utils/domain/facies/helpers/colors'

type Props = {
  color?: Color
}
withDefaults(defineProps<Props>(), {
  color: 'black',
})
</script>
