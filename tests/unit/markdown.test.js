import assert from 'node:assert/strict'
import test from 'node:test'
import { parseMarkdown } from '../../src/lib/markdownParser.js'

test('splits the reading introduction without losing content or heading IDs', () => {
  const parsed = parseMarkdown(
    '# Guide\n\nIntroduction.\n\n## Section\n\n- First\n- Second\n\n### Detail\n\n```text\nexample\n```\n\n## Section\n\nFinal paragraph.'
  )
  assert.equal(parsed.introHtml + parsed.bodyHtml, parsed.html)
  assert.match(parsed.introHtml, /Introduction/)
  assert.doesNotMatch(parsed.introHtml, /<h2/)
  assert.match(parsed.bodyHtml, /^<h2 id="section">/)
  assert.match(parsed.bodyHtml, /Final paragraph/)
  assert.deepEqual(
    parsed.headings.map((heading) => heading.id),
    ['section', 'detail', 'section-2']
  )
})

test('keeps a nested heading inside its quotation when there is no top-level section', () => {
  const parsed = parseMarkdown(
    '# Page\n\n> ## Quoted heading\n>\n> Paragraph.\n\n<script>alert("example")</script>'
  )
  assert.equal(parsed.introHtml, parsed.html)
  assert.equal(parsed.bodyHtml, '')
  assert.match(parsed.introHtml, /<blockquote>/)
  assert.doesNotMatch(parsed.introHtml, /<script>/)
})

test('embeds only registered illustrations without enabling raw Markdown HTML', () => {
  const fragment = '<figure id="chain-illustration"><h4>Server</h4></figure>'
  const parsed = parseMarkdown(
    '# Guide\n\n```illustration\npacking\n```\n\n## Chain\n\n```illustration\nchain\n```\n\n```illustration\nunknown\n```\n\n<script>unsafe()</script>',
    { packing: '<figure id="packing-illustration"></figure>', chain: fragment }
  )
  assert.match(parsed.introHtml, /id="packing-illustration"/)
  assert.ok(parsed.bodyHtml.includes(fragment))
  assert.match(parsed.bodyHtml, /<code class="language-illustration">unknown/)
  assert.doesNotMatch(parsed.html, /<script>/)
  assert.deepEqual(
    parsed.headings.map(({ id }) => id),
    ['chain']
  )
  assert.equal(parsed.introHtml + parsed.bodyHtml, parsed.html)
  assert.match(parseMarkdown('```illustration\nchain\n```').html, /<pre>/)
  assert.match(
    parseMarkdown('> ```illustration\n> chain\n> ```', { chain: fragment }).html,
    /<pre>/
  )
})
