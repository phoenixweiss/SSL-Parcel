<script setup>
import { ref, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useGlobalStore } from '@/stores/global'

const store = useGlobalStore()
const componentIds = ['cert_domain', 'cert_inter', 'private_key', 'cert_root', 'csr_code']
const activeId = ref('cert_domain')
const parcelPanel = ref(null)
const canStick = ref(true)
const isParcelAhead = ref(true)
let panelObserver
let parcelVisibilityObserver

function updateSticky() {
  canStick.value = parcelPanel.value?.offsetHeight <= window.innerHeight - 48
}

onMounted(() => {
  panelObserver = new ResizeObserver(updateSticky)
  panelObserver.observe(parcelPanel.value)
  parcelVisibilityObserver = new IntersectionObserver(([entry]) => {
    // Keep the shortcut only while its destination is below the viewport.
    isParcelAhead.value = entry.boundingClientRect.top >= (entry.rootBounds?.bottom ?? innerHeight)
  })
  parcelVisibilityObserver.observe(parcelPanel.value)
  window.addEventListener('resize', updateSticky)
})
onUnmounted(() => {
  panelObserver?.disconnect()
  parcelVisibilityObserver?.disconnect()
  window.removeEventListener('resize', updateSticky)
})

const statusDetails = {
  ready: { label: 'ui.component_ready', symbol: '✓' },
  missing: { label: 'ui.empty_required', symbol: '!' },
  invalid: { label: 'ui.component_incomplete', symbol: '×' },
  optional: { label: 'ui.optional', symbol: '—' }
}
const componentStates = computed(() =>
  Object.fromEntries(
    componentIds.map((id) => {
      const cert = store.getCertById(id)
      const kind = !cert.content?.trim()
        ? cert.required
          ? 'missing'
          : 'optional'
        : store.checkAriaInvalidCertContent(cert.content, cert.type) === false
          ? 'ready'
          : 'invalid'
      return [id, { kind, ...statusDetails[kind] }]
    })
  )
)

async function nextComponent() {
  const index = componentIds.indexOf(activeId.value)
  activeId.value = componentIds[index + 1]
  await nextTick()
  document.getElementById(activeId.value)?.focus()
}

function focusParcel() {
  parcelPanel.value?.scrollIntoView({ block: 'start' })
  parcelPanel.value?.focus({ preventScroll: true })
}
</script>

<template>
  <main class="container workspace">
    <div class="workspace_heading">
      <div>
        <h1>{{ $t('ui.main_header') }}</h1>
        <p>{{ $t('ui.intro_description') }}</p>
      </div>
    </div>
    <button v-show="isParcelAhead" type="button" class="mobile_jump" @click="focusParcel">
      {{ $t('ui.mobile_jump') }}
    </button>
    <div class="workspace_grid">
      <section class="component_navigation" :aria-label="$t('ui.components')">
        <h2>{{ $t('ui.choose_component') }}</h2>
        <div class="component_list">
          <button
            v-for="id in componentIds"
            :key="id"
            :data-component="id"
            :class="[{ active: activeId === id }, `state-${componentStates[id].kind}`]"
            :aria-pressed="activeId === id"
            :aria-label="$t(`certs.${id}.title`)"
            :aria-describedby="`${id}_status`"
            @click="activeId = id"
          >
            <span>
              <strong>{{ $t(`certs.${id}.title`) }}</strong>
              <span :id="`${id}_status`" class="component_status">
                <span class="status_symbol" aria-hidden="true">
                  <svg
                    v-if="['invalid', 'optional'].includes(componentStates[id].kind)"
                    viewBox="0 0 16 16"
                  >
                    <path
                      :d="
                        componentStates[id].kind === 'invalid' ? 'M3 3 13 13 M13 3 3 13' : 'M3 8H13'
                      "
                    />
                  </svg>
                  <template v-else>{{ componentStates[id].symbol }}</template>
                </span>
                <span>{{ $t(componentStates[id].label) }}</span>
              </span>
            </span>
            <span aria-hidden="true">›</span>
          </button>
        </div>
        <label class="mobile_component_label" for="component_select">{{
          $t('ui.choose_component')
        }}</label>
        <select
          id="component_select"
          v-model="activeId"
          aria-describedby="selected_component_status"
        >
          <option v-for="id in componentIds" :key="id" :value="id">
            {{ componentStates[id].symbol }} {{ $t(`certs.${id}.title`) }} —
            {{ $t(componentStates[id].label) }}
          </option>
        </select>
        <p
          id="selected_component_status"
          class="mobile_component_status"
          :class="`state-${componentStates[activeId].kind}`"
        >
          <span class="status_symbol" aria-hidden="true">
            <svg
              v-if="['invalid', 'optional'].includes(componentStates[activeId].kind)"
              viewBox="0 0 16 16"
            >
              <path
                :d="
                  componentStates[activeId].kind === 'invalid' ? 'M3 3 13 13 M13 3 3 13' : 'M3 8H13'
                "
              />
            </svg>
            <template v-else>{{ componentStates[activeId].symbol }}</template>
          </span>
          {{ $t(componentStates[activeId].label) }}
        </p>
      </section>
      <section class="editor_column" :aria-label="$t('ui.component_editor')">
        <DomainNameField />
        <CertificateItem
          v-for="id in componentIds"
          v-show="activeId === id"
          :key="id"
          :cert="store.getCertById(id)"
          :has-next="id !== 'csr_code'"
          @next="nextComponent"
        />
      </section>
      <aside
        ref="parcelPanel"
        class="package_column"
        :class="{ package_static: !canStick }"
        tabindex="-1"
        :aria-label="$t('ui.package_title')"
      >
        <DownloadFullChain />
      </aside>
    </div>
  </main>
</template>
