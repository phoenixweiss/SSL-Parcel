<script setup>
import { ref } from 'vue'
import { useGlobalStore } from '@/stores/global'

const store = useGlobalStore()
const touched = ref(false)
</script>

<template>
  <div class="domain_content">
    <label for="domain_name">{{ $t('ui.domain_name') }}</label>
    <input
      class="monospaced"
      v-model="store.domainName"
      type="text"
      id="domain_name"
      name="domain_name"
      :placeholder="$t('ui.domain_name_placeholder')"
      :aria-invalid="touched ? store.checkAriaInvalidDomainName : undefined"
      @blur="touched = true"
      autocomplete="off"
      autocapitalize="none"
      autocorrect="off"
      spellcheck="false"
    />
    <p class="domain_hint">{{ $t('ui.domain_hint') }}</p>
    <small v-if="touched && store.checkAriaInvalidDomainName === true">{{
      $t('ui.domain_name_invalid')
    }}</small>
  </div>
</template>
