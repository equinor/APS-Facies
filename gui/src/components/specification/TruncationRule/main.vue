<template>
  <div class="d-flex flex-column ga-3">
    <section class="d-flex flex-column ga-2">
      <subsection-title>Alpha selection</subsection-title>
      <alpha-fields :value="props.value" :min-fields="minFields" />
    </section>
    <section class="d-flex flex-column ga-2">
      <subsection-title>
        Truncation rule specification background facies
      </subsection-title>
      <component :is="props.table" :value="value" />
    </section>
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
import AlphaFields from '@/components/specification/TruncationRule/AlphaFields.vue'
import SubsectionTitle from '@/components/baseComponents/headings/SubsectionTitle.vue'

import type { TruncationRule } from '@/utils/domain/truncationRule'
import { computed } from 'vue'
import { type Component } from 'vue'
import type {
  Polygon,
  PolygonSerialization,
  PolygonSpecification,
} from '@/utils/domain/polygon/base'

const props = defineProps<{
  value: RULE
  table: Component
}>()

const minFields = computed(() => (props.value.type === 'bayfill' ? 3 : 2))
</script>
