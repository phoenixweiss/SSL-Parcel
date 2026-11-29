import { expect, test } from '@playwright/test'
import { selectComponent } from './helpers/components.js'

for (const language of ['en', 'ru']) {
  test(`shows PEM states in navigation while typing and after switching (${language})`, async ({
    page
  }) => {
    await page.setViewportSize({ width: 1440, height: 1000 })
    await page.goto(`./?lng=${language}#/`)
    for (const [id, label, required] of [
      ['cert_domain', 'CERTIFICATE', true],
      ['cert_inter', 'CERTIFICATE', false],
      ['private_key', 'PRIVATE KEY', true],
      ['cert_root', 'CERTIFICATE', false],
      ['csr_code', 'CERTIFICATE REQUEST', false]
    ]) {
      const entry = page.locator(`[data-component="${id}"]`)
      await expect(entry).toHaveClass(new RegExp(required ? 'state-missing' : 'state-optional'))
      await selectComponent(page, id)
      await page.locator(`#${id}`).fill('invalid test input')
      await expect(entry).toHaveClass(/state-invalid/)
      await expect(entry.locator('.component_status')).toContainText(
        language === 'ru' ? 'Ошибка формата PEM' : 'PEM format error'
      )
      await selectComponent(page, id === 'private_key' ? 'cert_domain' : 'private_key')
      await expect(entry).toHaveClass(/state-invalid/)
      await selectComponent(page, id)
      await page
        .locator(`#${id}`)
        .fill(`-----BEGIN ${label}-----\nZmFrZS10ZXN0\n-----END ${label}-----`)
      await expect(entry).toHaveClass(/state-ready/)
      await page.locator(`#${id}`).fill('   ')
      await expect(entry).toHaveClass(new RegExp(required ? 'state-missing' : 'state-optional'))
    }
  })
}

test('exposes the selected component status on mobile', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('./?lng=ru#/')
  await expect(page.locator('#selected_component_status')).toHaveClass(/state-missing/)
  await page.locator('#cert_domain').fill('invalid test input')
  await expect(page.locator('#selected_component_status')).toHaveClass(/state-invalid/)
  await page.locator('#component_select').selectOption('cert_root')
  await expect(page.locator('#selected_component_status')).toHaveClass(/state-optional/)
})
