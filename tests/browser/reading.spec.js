import { expect, test } from '@playwright/test'

for (const route of ['about', 'guide']) {
  for (const width of [320, 390, 1440]) {
    test(`keeps ${route} readable and navigable at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 })
      for (const language of ['en', 'ru']) {
        await page.goto(`./?lng=${language}#/${route}`)
        await expect(page.locator('.markdown_intro h1')).toBeVisible()
        const body = page.locator('.markdown_content')
        await expect(body.locator('p').first()).toBeVisible()
        const paragraph = await body
          .locator('p')
          .first()
          .evaluate((e) => ({
            font: parseFloat(getComputedStyle(e).fontSize),
            lineHeight: parseFloat(getComputedStyle(e).lineHeight),
            width: e.clientWidth
          }))
        expect(paragraph.font).toBeGreaterThanOrEqual(18)
        expect(paragraph.lineHeight).toBeGreaterThanOrEqual(29)
        expect(paragraph.width).toBeLessThanOrEqual(760)
        const toc = page.locator('.markdown_toc')
        if (width < 1024) {
          const intro = await page.locator('.markdown_intro').boundingBox()
          const tocBox = await toc.boundingBox()
          const bodyBox = await body.boundingBox()
          expect(tocBox.y).toBeGreaterThanOrEqual(intro.y + intro.height)
          expect(tocBox.y).toBeLessThan(bodyBox.y)
          await toc.locator('summary').click()
        }
        for (const link of await toc.getByRole('link').all()) {
          if (await link.isVisible())
            expect((await link.boundingBox()).height).toBeGreaterThanOrEqual(44)
        }
        const figures = page.locator('.sslfig')
        await expect(figures).toHaveCount(route === 'about' ? 1 : 2)
        await expect(page.locator('pre code.language-illustration')).toHaveCount(0)
        await expect(toc.locator('a')).not.toContainText(['Sent by the server', 'Передаёт сервер'])
        if (route === 'about') {
          const image = page.locator('#packing-illustration img')
          await expect
            .poll(() => image.evaluate((e) => e.complete && e.naturalWidth > 0))
            .toBe(true)
          await expect(image).not.toHaveAttribute('src', /^data:/)
          await expect(page.locator('#packing-illustration')).toContainText('intermediate.crt')
        } else {
          await expect(page.locator('#chain-illustration')).toContainText(
            language === 'en' ? 'Sent by the server' : 'Передаёт сервер'
          )
          await expect(page.locator('#fullchain-illustration')).toContainText(
            'example.com.fullchain.crt'
          )
          await expect(page.locator('#fullchain-illustration')).toContainText(
            'example.com.private.key'
          )
          await expect(body.locator('pre')).toHaveCount(0)
        }
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true
        )
        const firstLink = toc.getByRole('link').first()
        await firstLink.click()
        await expect(page).toHaveURL(/section=/)
        await page.locator('.theme_switcher').click()
        await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark')
        expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
          true
        )
        // Reset the preference for the next locale in the same browser context.
        await page.locator('.theme_switcher').click()
      }
    })
  }
}
