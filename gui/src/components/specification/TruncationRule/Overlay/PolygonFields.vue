<template>
  <div class="d-flex flex-column ga-2">
    <polygon-order :value="value" :rule="rule" overlay />
    <labeled-field label="GRF" position="start" fixed-width>
      <template #default="{ fieldAttrs }">
        <alpha-selection
          v-bind="fieldAttrs"
          :value="value.field"
          :rule="rule"
          :group="value.group.id"
          @input="updateField"
        />
      </template>
    </labeled-field>
    <labeled-field label="Overlay facies" position="start" fixed-width>
      <template #default="{ fieldAttrs }">
        <overlay-facies-specification
          v-bind="fieldAttrs"
          :value="value"
          :rule="rule"
        />
      </template>
    </labeled-field>
    <labeled-field
      v-if="hasMultipleFaciesSpecified"
      v-tooltip.bottom="PROBABILITY_FRACTION_HELP"
      label="Probability fraction"
      position="start"
      fixed-width
    >
      <template #default="{ fieldAttrs }">
        <polygon-fraction-field
          v-bind="fieldAttrs"
          :value="value"
          :rule="rule as TruncationRule<T, S, P>"
        />
      </template>
    </labeled-field>
    <labeled-field
      v-tooltip.bottom="'Truncation interval center point'"
      label="Center"
      position="start"
      fixed-width
    >
      <template #default="{ fieldAttrs }">
        <fraction-field
          v-bind="fieldAttrs"
          :model-value="value.center"
          variant="outlined"
          @update:model-value="updateCenter"
        />
      </template>
    </labeled-field>
  </div>
</template>

<script
  setup
  lang="ts"
  generic="
    T extends OverlayPolygon,
    S extends PolygonSerialization,
    P extends PolygonSpecification,
    RULE extends OverlayTruncationRule<T, S, P>
  "
>
import LabeledField from '@/components/baseComponents/LabeledField.vue'
import FractionField from '@/components/selection/FractionField.vue'
import PolygonFractionField from '@/components/selection/PolygonFractionField.vue'
import PolygonOrder from '@/components/specification/TruncationRule/order.vue'
import OverlayFaciesSpecification from '@/components/specification/Facies/overlay.vue'
import AlphaSelection from '@/components/specification/TruncationRule/AlphaSelection.vue'
import { PROBABILITY_FRACTION_HELP } from '@/components/specification/TruncationRule/helpTexts'

import type OverlayTruncationRule from '@/utils/domain/truncationRule/overlay'
import type {
  PolygonSerialization,
  PolygonSpecification,
} from '@/utils/domain/polygon/base'
import type { TruncationRule } from '@/utils/domain/truncationRule'
import type OverlayPolygon from '@/utils/domain/polygon/overlay'
import type { ID } from '@/utils/domain/types'
import type { MaybeFmuUpdatable } from '@/utils/domain/bases/fmuUpdatable'
import { useGaussianRandomFieldStore } from '@/stores/gaussian-random-fields'
import { hasFaciesSpecifiedForMultiplePolygons } from '@/utils/queries'
import { computed } from 'vue'

const props = defineProps<{
  value: T
  rule: RULE
}>()
const fieldStore = useGaussianRandomFieldStore()

const hasMultipleFaciesSpecified = computed(() =>
  hasFaciesSpecifiedForMultiplePolygons(props.rule.overlayPolygons),
)

function updateField(fieldId: ID | null): void {
  props.value.field = fieldId ? (fieldStore.byId(fieldId) ?? null) : null
}

function updateCenter(center: MaybeFmuUpdatable | null): void {
  if (center === null) {
    throw new Error('Cannot set center to be empty')
  }
  props.value.center = center
}
</script>
