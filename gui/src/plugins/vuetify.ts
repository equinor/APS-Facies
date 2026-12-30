import 'vuetify/styles/main.sass'
import { createVuetify, type IconAliases } from 'vuetify'
import { aliases, fa } from 'vuetify/iconsets/fa'
import * as components from 'vuetify/components'
import * as vuetifyDirectives from 'vuetify/directives'

import '@/style/main.scss'

import colors from 'vuetify/util/colors'

// Chromium 69 (RMS 14.2) has no flexbox 'gap', so Vuetify's 'ga-*' does nothing.
// Marks the page, so that 'style/main.scss' can fall back to margins
function markMissingFlexGap(): void {
  const flex = document.createElement('div')
  flex.style.display = 'flex'
  flex.style.flexDirection = 'column'
  flex.style.rowGap = '1px'
  flex.append(document.createElement('div'), document.createElement('div'))
  document.body.append(flex)
  const hasFlexGap = flex.scrollHeight === 1
  flex.remove()
  document.documentElement.classList.toggle('no-flex-gap', !hasFlexGap)
}

markMissingFlexGap()

// `v-tooltip` comes from floating-vue (see src/plugins/tooltip)
const { Tooltip: _tooltip, ...directives } = vuetifyDirectives

// Icons
import '@fortawesome/fontawesome-free/css/all.css'
import 'roboto-fontface/css/roboto/roboto-fontface.css'

function makeCustomIcons(): Partial<IconAliases> {
  const customIcons: { [key: string]: string } = {
    add: 'fas fa-plus-square',
    clipboard: 'far fa-clipboard',
    clipboardFailed: 'fas fa-exclamation-triangle',
    clipboardSuccess: 'fas fa-clipboard-check',
    copy: 'far fa-clone',
    createdByUser: 'fas fa-user',
    down: 'fas fa-arrow-down',
    externalLink: 'fas fa-external-link-alt',
    folder: 'far fa-folder',
    folderOpen: 'far fa-folder-open',
    fromRoxar: 'fas fa-desktop',
    help: 'far fa-question-circle',
    more: 'fas fa-ellipsis-v',
    observed: 'far fa-eye',
    observedNegated: 'far fa-eye-slash',
    openFolder: 'far fa-folder-open',
    paste: 'fas fa-paste',
    random: 'fas fa-dice-five',
    refresh: 'fas fa-sync-alt',
    remove: 'far fa-trash-alt',
    rerun: 'fas fa-redo-alt',
    search: 'fas fa-search',
    settings: 'fas fa-cog',
    up: 'fas fa-arrow-up',
  }
  for (const iconKey of Object.keys(customIcons)) {
    customIcons[`${iconKey}Spinner`] = customIcons[iconKey] + ' fa-spin'
    customIcons[`${iconKey}Negated`] = customIcons[`${iconKey}Negated`] ?? ''
  }
  return customIcons
}

function makeVuetifyIcons(): Partial<IconAliases> {
  const vuetifyIcons: { [key: string]: string } = {
    clear: 'fas fa-times fa-sm',
    dropdown: 'fas fa-caret-down fa-sm',
    expand: 'fas fa-chevron-down', // 'menu': '',
  }
  for (const iconKey of Object.keys(vuetifyIcons)) {
    if (vuetifyIcons[iconKey] === '') delete vuetifyIcons[iconKey]
  }
  return vuetifyIcons
}

const extendedAliases: Partial<IconAliases> = {
  ...aliases,
  ...makeVuetifyIcons(),
  ...makeCustomIcons(),
}

export default createVuetify({
  icons: {
    defaultSet: 'fa', // 'md' || 'mdi' || 'fa' || 'fa4'
    aliases: extendedAliases,

    // aliases,
    sets: { fa },
  },
  components: {
    ...components,
  },
  directives,
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        dark: false,
        colors: {
          primary: colors.blue.darken2, // '#1976D2',
          secondary: colors.grey.darken3, // '#424242',
          // Rename this to 'primary', and retire the blue, once every phase
          // of the redesign is done
          accent: '#007079',
          error: colors.red.accent2, // '#FF5252',
          info: colors.blue.base, // '#2196F3',
          success: colors.green.base, // '#4CAF50',
          warning: colors.amber.base, // '#FFC107'
        },
      },
    },
  },
})
