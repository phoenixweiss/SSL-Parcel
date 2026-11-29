<script setup>
import { downloadFile } from '@/lib/fileHandlingFunctions'
import { useGlobalStore } from '@/stores/global'
import { ref } from 'vue'

const store = useGlobalStore()
const downloadFailed = ref(false)
const touched = ref(false)

defineEmits(['next'])

const props = defineProps({
  hasNext: { type: Boolean, default: true },
  cert: {
    type: Object,
    required: true
  }
})

function validateCert() {
  return store.checkAriaInvalidCertContent(
    store.getCertById(props.cert.id).content,
    props.cert.type
  )
}

function downloadCertificate() {
  downloadFailed.value = false
  if (validateCert() !== false) return

  try {
    downloadFile(
      store.getCertById(props.cert.id).content,
      `${store.domainName}.${props.cert.name}`,
      props.cert.format
    )
  } catch {
    downloadFailed.value = true
  }
}
</script>

<template>
  <div class="cert_item">
    <div class="field_heading">
      <h2>
        <label :for="cert.id">{{ $t(`certs.${cert.id}.title`) }}</label>
      </h2>
      <span class="field_requirement">{{ $t(cert.required ? 'ui.required' : 'ui.optional') }}</span>
    </div>
    <p class="field_help">{{ $t(`certs.${cert.id}.help`) }}</p>
    <div class="row">
      <div class="cert_content">
        <textarea
          class="monospaced"
          v-model="store.getCertById(cert.id).content"
          :name="cert.name"
          :id="cert.id"
          rows="10"
          :placeholder="$t(`certs.${cert.id}.placeholder`)"
          :required="cert.required"
          :aria-invalid="touched ? validateCert() : undefined"
          @blur="touched = true"
          autocomplete="off"
          autocapitalize="off"
          autocorrect="off"
          spellcheck="false"
        ></textarea>
        <small v-if="touched && validateCert() === true">{{ $t('ui.cert_item_invalid') }}</small>
      </div>
      <div class="cert_download">
        <button
          v-if="validateCert() === false"
          class="outline secondary"
          @click="downloadCertificate"
        >
          {{ $t('ui.cert_item_format', { format: cert.format.toUpperCase() }) }}
        </button>
        <span v-if="validateCert() !== false" class="download_hint">{{
          $t('ui.individual_hint')
        }}</span>
        <button v-if="hasNext" class="outline secondary next_component" @click="$emit('next')">
          {{ $t('ui.next_component') }} →
        </button>
        <p v-if="downloadFailed" role="alert">{{ $t('ui.download_failed') }}</p>
        <div class="caption" v-if="validateCert() === false">
          {{ $t('ui.cert_item_filename') }}

          <code>{{ `${store.domainName}.${cert.name}.${cert.format}` }}</code>
        </div>
      </div>
    </div>
  </div>
</template>
