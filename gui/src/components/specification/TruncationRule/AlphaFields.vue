<template>
  <div class="d-flex flex-column ga-2">
    <labeled-field
      v-for="item in alphas"
      :key="item.channel"
      position="start"
      fixed-width
    >
      <template #label>
        <span
          >α<sub>{{ item.channel }}</sub></span
        >
      </template>
      <template #default="{ fieldAttrs }">
        <alpha-selection
          v-bind="fieldAttrs"
          :channel="item.channel"
          :value="item.selected"
          :rule="value as RULE"
          @input="(val: ID | null) => update(item, val)"
        />
      </template>
    </labeled-field>
  </div>
</template>

<script
  setup
  lang="ts"
  generic="
    T extends Polygon,
    S extends PolygonSerialization,
    P extends PolygonSpecification,
    RULE extends TruncationRule<T, S, P>
  "
>
import type { ID } from '@/utils/domain/types'
import type TruncationRule from '@/utils/domain/truncationRule/base'
import type {
  Polygon,
  PolygonSerialization,
  PolygonSpecification,
} from '@/utils/domain/polygon/base'
import type { GaussianRandomField } from '@/utils/domain'

import AlphaSelection from './AlphaSelection.vue'
import LabeledField from '@/components/baseComponents/LabeledField.vue'
import { computed } from 'vue'
import { useTruncationRuleStore } from '@/stores/truncation-rules'
import { useGaussianRandomFieldStore } from '@/stores/gaussian-random-fields'

interface AlphaField {
  channel: number
  selected: GaussianRandomField | null
}

function defaultChannels(num: number): AlphaField[] {
  const items: AlphaField[] = []
  for (let i = 1; i <= num; i++) {
    // NOTE: The alpha channels are (supposed to be) 1-indexed
    items.push({ channel: i, selected: null })
  }
  return items
}

type Props = {
  value: RULE
  minFields?: number
}
const props = withDefaults(defineProps<Props>(), { minFields: 2 })
const fieldStore = useGaussianRandomFieldStore()
const ruleStore = useTruncationRuleStore()

const alphas = computed<AlphaField[]>(() =>
  props.value
    ? props.value.backgroundFields.map((field, index) => {
        return {
          channel: index + 1,
          selected: field,
        }
      })
    : defaultChannels(props.minFields),
)

async function update(
  { channel }: AlphaField,
  fieldId: ID | null,
): Promise<void> {
  const field = (fieldId && fieldStore.identifiedAvailable[fieldId]) || null
  ruleStore.updateBackgroundField(props.value, channel - 1, field)
}
</script>
