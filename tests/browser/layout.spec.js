import { expect, test } from '@playwright/test'
import { selectComponent } from './helpers/components.js'

for (const width of [390, 1440]) {
  test(`keeps editing and download controls readable and reachable at ${width}px`, async ({
    page
  }) => {
    await page.setViewportSize({ width, height: 900 })
    for (const language of ['en', 'ru']) {
      await page.goto(`./?lng=${language}#/`)
      await expect(page.locator('#domain_name')).toBeVisible()
      await expect(page.locator('.header_links a').first()).toHaveText(
        language === 'ru' ? 'Главная' : 'Home'
      )
      await expect(page.locator('main img')).toHaveCount(0)
      await expect(page.locator('.logo img')).toHaveCount(1)
      const logo = await page.locator('.logo').boundingBox()
      const heading = await page.locator('h1').boundingBox()
      expect(Math.abs(logo.x - heading.x)).toBeLessThan(1)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true
      )
      await selectComponent(page, 'private_key')
      await expect(page.locator('#private_key')).toBeVisible()
      await expect(page.locator('#cert_domain')).not.toBeVisible()
      const fontSize = await page
        .locator('#private_key')
        .evaluate((e) => parseFloat(getComputedStyle(e).fontSize))
      expect(fontSize).toBeGreaterThanOrEqual(14)
      for (const control of await page
        .locator('header a, header button, header summary, main button, main summary')
        .all()) {
        if (!(await control.isVisible())) continue
        const box = await control.boundingBox()
        expect(box.height).toBeGreaterThanOrEqual(44)
        expect(box.width).toBeGreaterThanOrEqual(44)
      }
      if (width > 1100) {
        await page.locator('#private_key').evaluate((e) => {
          e.style.height = '1200px'
        })
        await page.evaluate(() => window.scrollTo(0, 400))
        const parcel = await page.locator('.chain_download').boundingBox()
        expect(parcel.y).toBeGreaterThanOrEqual(23)
        expect(parcel.y).toBeLessThanOrEqual(25)
      } else {
        await page.evaluate(() => window.scrollTo(0, 0))
        await expect(page.locator('.mobile_jump')).toBeVisible()
        await page.locator('.mobile_jump').click()
        await expect(page.locator('.package_column')).toBeFocused()
        await expect(page.locator('.chain_download')).toBeInViewport()
      }
    }
  })
}

test('keeps ZIP controls reachable on short screens', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 400 })
  await page.goto('./?lng=ru#/')
  await expect(page.locator('.package_column')).toHaveCSS('position', 'static')
  await page.locator('.chain_download > button').scrollIntoViewIfNeeded()
  await expect(page.locator('.chain_download > button')).toBeInViewport()
})
