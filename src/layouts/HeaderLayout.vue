<script setup>
import { APP_NAME } from '@/constants'
import { useBaseUrl } from '@/helpers/useBaseUrl'
import parcel from '@/assets/brand/parcel.png'

const baseUrl = useBaseUrl()
</script>

<template>
  <header class="site_header">
    <nav class="container header_navigation">
      <div class="brand_block">
        <a class="logo" :aria-label="APP_NAME" :href="baseUrl">
          <img :src="parcel" alt="" width="52" height="52" />
          <span>{{ APP_NAME }}</span>
        </a>
        <p class="service_description">{{ $t('ui.service_description') }}</p>
      </div>
      <div class="header_links">
        <RouterLink to="/">{{ $t('pages.home') }}</RouterLink>
        <RouterLink to="/guide">{{ $t('pages.guide') }}</RouterLink>
        <RouterLink to="/about">{{ $t('pages.about') }}</RouterLink>
      </div>
      <div class="header_controls">
        <LanguageSelector />
        <ThemeSwitch />
      </div>
    </nav>
  </header>
</template>
