<script setup>
import { SUPPORTED_LANGUAGES, DEFAULT_LANGUAGE } from '@/constants'
import { useGlobalStore } from '@/stores/global'
import { computed, ref } from 'vue'
import { useTranslation } from 'i18next-vue'

const globalStore = useGlobalStore()
const dropdown = ref(null)

const currentLanguage = computed(() => globalStore.currentLanguage || DEFAULT_LANGUAGE)
const availableLanguages = computed(() => SUPPORTED_LANGUAGES)
const { t } = useTranslation()

const changeLanguage = (lang) => {
  globalStore.setLanguage(lang)
  dropdown.value.open = false
  dropdown.value.querySelector('summary')?.focus()
}
</script>

<template>
  <details ref="dropdown" class="dropdown">
    <summary
      role="button"
      class="outline secondary"
      :aria-label="t('ui.language_selector', { language: currentLanguage.toUpperCase() })"
    >
      {{ currentLanguage.toUpperCase() }}
    </summary>
    <ul>
      <li v-for="lang in availableLanguages" :key="lang">
        <a href="#" @click.prevent="changeLanguage(lang)">{{ lang.toUpperCase() }}</a>
      </li>
    </ul>
  </details>
</template>

<style lang="scss"></style>
