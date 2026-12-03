<template>
  <v-card variant="outlined" rounded="lg" class="group-card">
    <div class="d-flex align-center justify-space-between pl-3 pr-1 pt-1">
      <subsection-title>
        Background facies group {{ index + 1 }}
      </subsection-title>
      <v-btn
        icon="$remove"
        variant="text"
        size="small"
        density="comfortable"
        :aria-label="`Remove background facies group ${index + 1}`"
        @click="emit('remove')"
      />
    </div>
    <labeled-field
      v-tooltip.bottom="'Which facies these overlay polygons should cover'"
      label="Background"
      position="start"
      fixed-width
      class="px-3 pb-2"
    >
      <template #default="{ fieldAttrs }">
        <background-group-facies-specification
          v-bind="fieldAttrs"
          :value="value"
          :rule="rule"
        />
      </template>
    </labeled-field>
    <p v-if="polygons.length === 0" class="px-3 pb-2 text-caption">
      Select one, or more background facies
    </p>
    <template v-for="polygon in polygons" :key="polygon.id">
      <v-divider />
      <overlay-polygon-fields
        :value="polygon"
        :rule="rule as OverlayTruncationRule<T, S, P>"
        class="pa-3"
      />
    </template>
  </v-card>
</template>

<script
  setup
  lang="ts"
  generic="
    T extends OverlayPolygon,
    S extends PolygonSerialization,
    P extends PolygonSpecification,
    RULE extends
      | OverlayTruncationRule<T, S, P>
      | InstantiatedOverlayTruncationRule
  "
>
import LabeledField from '@/components/baseComponents/LabeledField.vue'
import SubsectionTitle from '@/components/baseComponents/headings/SubsectionTitle.vue'
import BackgroundGroupFaciesSpecification from '@/components/specification/Facies/backgroundGroup.vue'
import OverlayPolygonFields from './PolygonFields.vue'
import type { OverlayGroup } from './types'

import type {
  PolygonSerialization,
  PolygonSpecification,
} from '@/utils/domain/polygon/base'
import type {
  InstantiatedOverlayTruncationRule,
  OverlayPolygon,
} from '@/utils/domain'
import type OverlayTruncationRule from '@/utils/domain/truncationRule/overlay'
import { computed } from 'vue'

const props = defineProps<{
  value: OverlayGroup
  rule: RULE
  index: number
}>()
const emit = defineEmits<{
  (event: 'remove'): void
}>()

const polygons = computed(() =>
  [...props.value.polygons].sort((a, b) => a.order - b.order),
)
</script>

<style lang="scss" scoped>
.group-card {
  border-color: rgba(var(--v-border-color), 0.22);
}
</style>
