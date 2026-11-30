import { expect, test } from '@playwright/test'
import { fillComponent } from './helpers/components.js'

const fakePem = (label) => `-----BEGIN ${label}-----\nZmFrZS10ZXN0\n-----END ${label}-----`

for (const viewport of [
  { width: 320, height: 568 },
  { width: 360, height: 640 },
  { width: 390, height: 844 },
  { width: 430, height: 932 }
]) {
  test(`keeps the mobile ZIP shortcut out of content at ${viewport.width}px`, async ({ page }) => {
    await page.setViewportSize(viewport)
    for (const language of ['en', 'ru']) {
      for (const theme of ['light', 'dark']) {
        for (const filled of [false, true]) {
          await page.goto(`./?lng=${language}#/`)
          await expect(page.locator('#domain_name')).toBeVisible()
          await page.evaluate((theme) => {
            document.documentElement.dataset.theme = theme
          }, theme)
          if (filled) {
            await page.locator('#domain_name').fill('example.test')
            await fillComponent(page, 'cert_domain', fakePem('CERTIFICATE'))
            await fillComponent(page, 'private_key', fakePem('PRIVATE KEY'))
            await page.getByRole('radio').last().check()
          }

          await page.evaluate(() => window.scrollTo(0, 0))
          const jump = page.locator('.mobile_jump')
          await expect(jump).toBeVisible()
          const jumpBox = await jump.boundingBox()
          const formBox = await page.locator('.workspace_grid').boundingBox()
          expect(jumpBox.y + jumpBox.height).toBeLessThanOrEqual(formBox.y)
          await jump.focus()
          await jump.press('Enter')
          await expect(page.locator('.package_column')).toBeFocused()
          await expect(jump).toBeHidden()
          await expect(page.locator('.chain_download')).toBeInViewport()

          // Reaching the panel by scrolling must also hide the shortcut.
          await page.evaluate(() => window.scrollTo(0, 0))
          await expect(jump).toBeVisible()
          await page.evaluate(() => {
            const panel = document.querySelector('.package_column')
            window.scrollTo(0, panel.getBoundingClientRect().top + scrollY - innerHeight + 20)
          })
          await expect(jump).toBeHidden()
          await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
          await expect(jump).toBeHidden()
          await expect(page.locator('footer')).toBeInViewport()
          // Check actual hit targets, not just bounding rectangles behind an overlay.
          expect(
            await page
              .locator('footer a')
              .evaluateAll((links) =>
                links.every((link) =>
                  Array.from(link.getClientRects()).every((box) =>
                    link.contains(
                      document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2)
                    )
                  )
                )
              )
          ).toBe(true)
          expect(
            await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)
          ).toBe(true)
        }
      }
    }
  })
}
