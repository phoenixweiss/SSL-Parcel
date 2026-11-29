<script setup>
import JSZip from 'jszip'
import { useGlobalStore } from '@/stores/global'
import { downloadFile } from '@/lib/fileHandlingFunctions'
import { computed, ref } from 'vue'

const store = useGlobalStore()
const informationPanel = ref(null)

function closeInformation() {
  informationPanel.value?.hidePopover()
}

// Computed property to check if all required certificates and domain name are valid
const isDownloadButtonEnabled = computed(() => store.areCertsValid())

// Computed property to get a list of invalid fields (certificates and domain name)
const invalidCerts = computed(() => store.getInvalidCerts())

const packageFiles = computed(() => {
  const domain = store.checkAriaInvalidDomainName === false ? store.domainName : 'example.com'
  const populated = store.certs.filter((cert) => cert.content?.trim())
  const files = mergeCertificates.value
    ? populated.filter((cert) => !Number.isInteger(cert.chainOrder))
    : populated
  const names = files.map((cert) => `${domain}.${cert.name}.${cert.format}`)
  if (mergeCertificates.value && populated.some((cert) => Number.isInteger(cert.chainOrder))) {
    names.unshift(`${domain}.fullchain.crt`)
  }
  return names
})

// Export mode for the certificate files
const mergeCertificates = ref(false)
const isDownloading = ref(false)
const downloadFailed = ref(false)

async function downloadFullSSLChain() {
  if (!isDownloadButtonEnabled.value || isDownloading.value) {
    return
  }

  isDownloading.value = true
  downloadFailed.value = false

  try {
    const zip = new JSZip()

    if (mergeCertificates.value) {
      // Keep certificate order explicit: domain, intermediate certificate(s), optional root.
      const fullChainContent = `${store.certs
        .filter((cert) => Number.isInteger(cert.chainOrder) && cert.content?.trim())
        .sort((firstCert, secondCert) => firstCert.chainOrder - secondCert.chainOrder)
        .map((cert) => cert.content.trim())
        .join('\n')}\n`

      const fullChainFileName = `${store.domainName}.fullchain.crt`
      zip.file(fullChainFileName, fullChainContent)
    } else {
      // Add each certificate individually using names from YAML file
      store.certs.forEach((cert) => {
        if (cert.content && cert.content.trim() !== '') {
          const filename = `${store.domainName}.${cert.name}.${cert.format}`
          zip.file(filename, cert.content)
        }
      })
    }

    const privateKey = store.certs.find((cert) => cert.id === 'private_key')
    if (privateKey && privateKey.content && privateKey.content.trim() !== '') {
      const privateKeyFileName = `${store.domainName}.${privateKey.name}.key`
      zip.file(privateKeyFileName, privateKey.content)
    }

    const csrRequest = store.certs.find((cert) => cert.id === 'csr_code')
    if (csrRequest && csrRequest.content && csrRequest.content.trim() !== '') {
      const csrFileName = `${store.domainName}.${csrRequest.name}.csr`
      zip.file(csrFileName, csrRequest.content)
    }

    const content = await zip.generateAsync({ type: 'blob' })

    const sanitizedDomainName = store.domainName.replace(/\./g, '_')
    downloadFile(content, `${sanitizedDomainName}_ssl_chain`, 'zip')
  } catch {
    downloadFailed.value = true
  } finally {
    isDownloading.value = false
  }
}
</script>

<template>
  <div class="chain_download">
    <div class="package_heading">
      <div>
        <h2>{{ $t('ui.package_title') }}</h2>
        <p>{{ $t('ui.package_description') }}</p>
        <p class="local_note">
          <button
            class="information_trigger"
            popovertarget="privacy-information"
            :aria-label="$t('ui.privacy_details')"
            :title="$t('ui.privacy_details')"
          >
            <span>{{ $t('ui.local_note') }}</span>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 11v6" />
              <circle class="information_dot" cx="12" cy="7.5" r="1" />
            </svg>
          </button>
        </p>
      </div>
    </div>
    <fieldset class="package_mode">
      <legend>{{ $t('ui.package_mode') }}</legend>
      <label>
        <input type="radio" name="certificate_mode" v-model="mergeCertificates" :value="false" />
        {{ $t('ui.separate_mode') }}
      </label>
      <label>
        <input type="radio" name="certificate_mode" v-model="mergeCertificates" :value="true" />
        {{ $t('ui.merged_mode') }}
      </label>
      <p class="mode_hint">{{ $t('ui.mode_hint') }}</p>
    </fieldset>
    <div class="package_contents">
      <h3>{{ $t('ui.package_contents') }}</h3>
      <ul v-if="packageFiles.length" class="file_list">
        <li v-for="filename in packageFiles" :key="filename">
          <code>{{ filename }}</code>
        </li>
      </ul>
      <p v-else class="package_empty">{{ $t('ui.package_empty') }}</p>
    </div>
    <button
      @click="downloadFullSSLChain"
      :disabled="!isDownloadButtonEnabled || isDownloading"
      :aria-busy="isDownloading"
    >
      {{ $t(isDownloading ? 'ui.preparing_zip' : 'ui.chain_download_button') }}
    </button>
    <p v-if="downloadFailed" role="alert">{{ $t('ui.download_failed') }}</p>
    <div v-if="invalidCerts.length > 0" class="error-messages">
      <p>{{ $t('ui.chain_invalid_list') }} {{ invalidCerts.map((key) => $t(key)).join(', ') }}</p>
    </div>
    <aside
      ref="informationPanel"
      id="privacy-information"
      class="information_panel"
      popover
      role="dialog"
      aria-labelledby="privacy-information-title"
    >
      <div class="information_heading">
        <h2 id="privacy-information-title">{{ $t('ui.privacy_details') }}</h2>
        <button
          class="information_close"
          popovertarget="privacy-information"
          popovertargetaction="hide"
          :aria-label="$t('ui.close_information')"
          :title="$t('ui.close_information')"
          autofocus
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12 M18 6 6 18" /></svg>
        </button>
      </div>
      <p>{{ $t('ui.privacy_notice_body') }}</p>
      <RouterLink to="/guide" @click="closeInformation">{{ $t('ui.guide_link') }} ↗</RouterLink>
    </aside>
  </div>
</template>
