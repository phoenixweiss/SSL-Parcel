<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { loadMarkdownContent } from '@/lib/markdownLoader'
import { useGlobalStore } from '@/stores/global'
import '@/content/illustrations/illustrations.css'

const parsedMarkdown = ref({ html: '', introHtml: '', bodyHtml: '', headings: [] })
const activeHeadingId = ref('')
const isDesktop = ref(false)
const tocOpen = ref(false)
const route = useRoute()
const globalStore = useGlobalStore()
let loadRequestId = 0
let desktopMediaQuery

const markdownFile = computed(() => route.meta.markdownFile || route.params.file || 'about')

const tocChapters = computed(() => {
  const chapters = []
  for (const heading of parsedMarkdown.value.headings) {
    if (heading.level === 2 || chapters.length === 0) {
      chapters.push({ heading, children: [] })
    } else {
      chapters.at(-1).children.push(heading)
    }
  }
  return chapters
})
const activeChapterId = computed(
  () =>
    tocChapters.value.find(
      (chapter) =>
        chapter.heading.id === activeHeadingId.value ||
        chapter.children.some((heading) => heading.id === activeHeadingId.value)
    )?.heading.id
)

const loadMarkdown = async (fileName, language) => {
  const requestId = ++loadRequestId
  const content = await loadMarkdownContent(fileName, language)

  if (requestId === loadRequestId) {
    parsedMarkdown.value = content
  }
}

const headingLocation = (headingId) => ({
  path: route.path,
  query: { ...route.query, section: headingId }
})

const scrollToHeading = async (headingId) => {
  if (!headingId) {
    return
  }

  await nextTick()
  document.getElementById(headingId)?.scrollIntoView({ block: 'start' })
}

const updateActiveHeading = () => {
  const headings = parsedMarkdown.value.headings

  if (headings.length === 0) {
    activeHeadingId.value = ''
    return
  }

  const activationOffset = 160
  let activeHeading = headings[0]

  for (const heading of headings) {
    const headingElement = document.getElementById(heading.id)

    if (!headingElement || headingElement.getBoundingClientRect().top > activationOffset) {
      break
    }

    activeHeading = heading
  }

  activeHeadingId.value = activeHeading.id
}

const updateTocLayout = (mediaQuery) => {
  isDesktop.value = mediaQuery.matches
  tocOpen.value = mediaQuery.matches
}

const handleTocToggle = (event) => {
  if (isDesktop.value) {
    event.currentTarget.open = true
    tocOpen.value = true
    return
  }

  tocOpen.value = event.currentTarget.open
}

const handleTocSummaryClick = (event) => {
  if (isDesktop.value) {
    event.preventDefault()
  }
}

watch(
  [markdownFile, () => globalStore.currentLanguage],
  ([fileName, language]) => loadMarkdown(fileName, language),
  { immediate: true }
)

watch(
  [() => parsedMarkdown.value.headings, () => route.query.section],
  async ([, section]) => {
    await scrollToHeading(section)
    updateActiveHeading()
  },
  { flush: 'post' }
)

onMounted(() => {
  desktopMediaQuery = window.matchMedia('(min-width: 1024px)')
  updateTocLayout(desktopMediaQuery)
  desktopMediaQuery.addEventListener('change', updateTocLayout)
  window.addEventListener('scroll', updateActiveHeading, { passive: true })
})

onBeforeUnmount(() => {
  desktopMediaQuery?.removeEventListener('change', updateTocLayout)
  window.removeEventListener('scroll', updateActiveHeading)
})
</script>

<template>
  <main class="container markdown_page">
    <RouterLink class="markdown_back" to="/">← {{ $t('pages.back_to_tool') }}</RouterLink>
    <article class="markdown_article">
      <div class="markdown_intro" v-html="parsedMarkdown.introHtml"></div>
      <div class="markdown_content" v-html="parsedMarkdown.bodyHtml"></div>
      <details
        v-if="tocChapters.length > 0"
        class="markdown_toc"
        :open="tocOpen"
        @toggle="handleTocToggle"
      >
        <summary @click="handleTocSummaryClick">{{ $t('pages.on_this_page') }}</summary>
        <nav class="markdown_toc_navigation" :aria-label="$t('pages.on_this_page')">
          <ul>
            <li
              v-for="chapter in tocChapters"
              :key="chapter.heading.id"
              :class="[
                `toc_level_${chapter.heading.level}`,
                { toc_current_chapter: activeChapterId === chapter.heading.id }
              ]"
            >
              <RouterLink
                :to="headingLocation(chapter.heading.id)"
                :aria-current="activeHeadingId === chapter.heading.id ? 'location' : undefined"
                >{{ chapter.heading.text }}</RouterLink
              >
              <ul v-if="chapter.children.length" v-show="activeChapterId === chapter.heading.id">
                <li
                  v-for="heading in chapter.children"
                  :key="heading.id"
                  :class="`toc_level_${heading.level}`"
                >
                  <RouterLink
                    :to="headingLocation(heading.id)"
                    :aria-current="activeHeadingId === heading.id ? 'location' : undefined"
                    >{{ heading.text }}</RouterLink
                  >
                </li>
              </ul>
            </li>
          </ul>
        </nav>
      </details>
    </article>
    <div class="markdown_related">
      <RouterLink to="/">← {{ $t('pages.back_to_tool') }}</RouterLink>
      <RouterLink :to="markdownFile === 'guide' ? '/about' : '/guide'"
        >{{ $t(markdownFile === 'guide' ? 'pages.about' : 'pages.guide') }} →</RouterLink
      >
    </div>
  </main>
</template>

<style lang="scss">
#app > main.markdown_page {
  max-width: 1120px;
  padding-block: 32px 64px;
}
.markdown_back {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  font-size: 16px;
  margin-bottom: 28px;
}
.markdown_article {
  display: grid;
  grid-template-columns: minmax(0, 736px) 280px;
  column-gap: 72px;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0;
  box-shadow: none;
  background: transparent;
  row-gap: 0;
  align-items: start;
}
.markdown_related {
  display: flex;
  flex-wrap: wrap;
  gap: 16px 32px;
  max-width: 736px;
  margin-top: 40px;
  padding-top: 20px;
  border-top: 1px solid var(--parcel-line);
  a {
    display: inline-flex;
    align-items: center;
    min-height: 44px;
    font-size: 16px;
  }
}
.markdown_intro {
  grid-column: 1;
  grid-row: 1;
}
.markdown_content {
  grid-column: 1;
  grid-row: 2;
}
.markdown_intro,
.markdown_content {
  min-width: 0;
  color: var(--parcel-ink);
  font-size: 18px;
  line-height: 1.67;
  overflow-wrap: anywhere;

  h1,
  h2,
  h3,
  h4 {
    color: var(--parcel-ink);
    font-weight: 700;
    letter-spacing: -0.025em;
  }
  h1 {
    font-size: 40px;
    line-height: 1.15;
    margin: 0 0 22px;
  }
  h2 {
    font-size: 28px;
    line-height: 1.3;
    margin: 44px 0 20px;
  }
  h3 {
    font-size: 23px;
    line-height: 1.35;
    margin: 32px 0 16px;
  }
  h4 {
    font-size: 20px;
    line-height: 1.4;
    margin: 28px 0 12px;
  }
  h2,
  h3,
  h4 {
    scroll-margin-top: 32px;
  }
  p {
    margin: 0 0 22px;
  }
  strong {
    color: var(--parcel-ink);
  }
  ul,
  ol {
    padding-left: 28px;
    margin: 0 0 24px;
  }
  li {
    padding-left: 6px;
    margin-bottom: 10px;
  }
  li::marker {
    color: var(--pico-primary);
  }
  a {
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  code {
    font-size: 0.86em;
    line-height: 1.5;
    padding: 2px 5px;
    border: 1px solid var(--parcel-line);
    border-radius: 4px;
    background: var(--parcel-surface);
    color: var(--parcel-ink);
  }
  pre {
    max-width: 100%;
    overflow-x: auto;
    padding: 20px;
    margin: 24px 0;
    background: var(--parcel-surface);
    border: 1px solid var(--parcel-line);
    border-radius: 8px;
  }
  pre code {
    display: block;
    width: max-content;
    min-width: 100%;
    padding: 0;
    border: 0;
    font-size: 16px;
    line-height: 1.6;
    white-space: pre;
  }
  blockquote {
    margin: 24px 0;
    padding: 16px 20px;
    border-left: 3px solid var(--pico-primary);
    color: var(--parcel-ink);
    background: var(--parcel-soft);
  }
  blockquote > :last-child {
    margin-bottom: 0;
  }
  table {
    display: block;
    max-width: 100%;
    overflow-x: auto;
    margin: 24px 0;
    font-size: 16px;
  }
  th,
  td {
    padding: 12px 16px;
    border-color: var(--parcel-line);
  }
  th {
    background: var(--parcel-soft);
    color: var(--parcel-ink);
  }
}
.markdown_intro > p {
  font-size: 20px;
  line-height: 1.6;
  color: var(--parcel-muted);
  margin-bottom: 0;
}
.markdown_content > :first-child {
  margin-top: 40px;
}
.markdown_toc {
  grid-column: 2;
  grid-row: 1 / span 2;
  position: sticky;
  top: 24px;
  max-height: calc(100dvh - 48px);
  overflow-y: auto;
  overflow-x: hidden;
  margin: 0;
  padding: 0;
  min-width: 0;
  border: 0;
  summary {
    color: var(--parcel-ink);
    font-size: 16px;
    font-weight: 650;
    line-height: 1.5;
    margin-bottom: 16px;
    padding: 8px 12px;
  }
}
@media (min-width: 1024px) {
  .markdown_toc summary {
    cursor: default;
    list-style: none;
  }
  .markdown_toc summary::after,
  .markdown_toc summary::-webkit-details-marker {
    display: none;
  }
  .markdown_toc summary::marker {
    content: '';
  }
}
.markdown_toc_navigation {
  display: block;
  padding: 0;
  ul,
  li {
    display: block;
    padding: 0;
    margin: 0;
    list-style: none;
  }
  a {
    display: flex;
    align-items: center;
    min-height: 44px;
    margin: 0;
    padding: 9px 11px;
    font-size: 16px;
    line-height: 1.5;
    border: 1px solid transparent;
    border-radius: 6px;
    color: var(--parcel-muted);
    text-decoration: none;
    overflow-wrap: anywhere;
  }
  a:hover {
    text-decoration: underline;
    background: var(--parcel-soft);
    color: var(--pico-primary);
  }
  a[aria-current='location'],
  .toc_current_chapter > a {
    border-color: transparent;
    background: var(--parcel-active);
    color: var(--pico-primary);
    font-weight: 650;
  }
  a[aria-current='location'] {
    text-decoration: underline;
    text-underline-offset: 4px;
  }
  .toc_level_3 > a {
    padding-left: 25px;
    font-size: 14px;
  }
  .toc_level_4 > a {
    padding-left: 39px;
    font-size: 14px;
  }
}
@media (max-width: 1199px) {
  .markdown_article {
    grid-template-columns: minmax(0, 1fr) 260px;
    column-gap: 40px;
  }
}
@media (max-width: 1023px) {
  #app > main.markdown_page {
    max-width: 720px;
    padding-block: 24px 40px;
  }
  .markdown_back {
    margin-bottom: 24px;
  }
  .markdown_article {
    grid-template-columns: minmax(0, 1fr);
  }
  .markdown_intro {
    grid-column: 1;
    grid-row: 1;
  }
  .markdown_content {
    grid-column: 1;
    grid-row: 3;
  }
  .markdown_toc {
    grid-column: 1;
    grid-row: 2;
    position: static;
    max-height: min(60dvh, 560px);
    margin-top: 24px;
    background: var(--parcel-surface);
    border: 1px solid var(--parcel-control);
    border-radius: 8px;
  }
  .markdown_toc summary {
    display: flex;
    align-items: center;
    min-height: 48px;
    margin: 0;
    padding: 12px 16px;
  }
  .markdown_toc_navigation {
    padding: 0 8px 8px;
  }
  .markdown_intro h1 {
    font-size: 32px;
    line-height: 1.2;
  }
  .markdown_intro > p {
    font-size: 18px;
    line-height: 1.67;
  }
  .markdown_content h2 {
    font-size: 26px;
  }
  .markdown_content h3 {
    font-size: 22px;
  }
  .markdown_content pre {
    padding: 16px;
  }
  .markdown_content pre code {
    font-size: 14px;
  }
}
</style>
