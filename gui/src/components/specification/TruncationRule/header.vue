<template>
  <div class="d-flex flex-column ga-2">
    <labeled-field label="Rule" position="start" fixed-width>
      <template #default="{ fieldAttrs }">
        <v-select
          v-bind="fieldAttrs"
          v-model="type"
          :items="truncationRules"
          item-props
        />
      </template>
    </labeled-field>
    <labeled-field label="Template" position="start" fixed-width>
      <template #default="{ fieldAttrs }">
        <v-combobox
          v-bind="fieldAttrs"
          :model-value="preset.template"
          :items="templates"
          :disabled="!type"
          @update:model-value="
            (value: string | RuleName) => {
              // value will always be the object from :items
              // ref https://vuetifyjs.com/en/components/combobox/#caveats
              // however, the typing insists that @update:model-value gives a string
              rulePresetStore.change(
                type,
                typeof value === 'string' ? value : value.title,
              )
            }
          "
        >
          <template #item="{ item, props }">
            <truncation-rule-preview
              v-bind="props"
              :value="item.title"
              :type="type!"
              :disabled="item.props.disabled"
              :overlay="item.props.overlay"
            />
          </template>
        </v-combobox>
      </template>
    </labeled-field>
  </div>
</template>

<script setup lang="ts">
import TruncationRulePreview from './TruncationRulePreview.vue'
import LabeledField from '@/components/baseComponents/LabeledField.vue'

import { computed } from 'vue'
import { type RuleName, useTruncationRuleStore } from '@/stores/truncation-rules'
import { useTruncationRulePresetStore } from '@/stores/truncation-rules/presets'
import type { TruncationRuleType } from '@/utils/domain/truncationRule/base'
import { useOptionStore } from '@/stores/options'
import type { ListItem } from '@/utils/typing'

const ruleStore = useTruncationRuleStore()
const rulePresetStore = useTruncationRulePresetStore()
const optionStore = useOptionStore()

const truncationRules = computed(() => ruleStore.ruleTypes)
const templates = computed<ListItem<never, { overlay: boolean }>[]>(() =>
  ruleStore.ruleNames
    // templates with overlay will only work as expected if facies selection is automatic
    .filter((template) =>
      template.overlay ? optionStore.options.automaticFaciesFill : true,
    )
    .map(({ title, overlay, disabled }) => ({
      title,
      props: {
        overlay,
        disabled,
      },
    })),
)

const preset = computed(() => {
  const rule = ruleStore.current
  return {
    type: rulePresetStore.type,
    template: rulePresetStore.templateId ?? rule?.name ?? '',
  }
})

const type = computed<TruncationRuleType | null>({
  get: () => rulePresetStore.type,
  set: (value: TruncationRuleType | null) => rulePresetStore.change(value, null),
})
</script>
