import { expect, test } from '@playwright/test'

for (const width of [390, 1440]) {
  test(`opens and dismisses service information at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 })
    await page.goto('./?lng=ru#/')
    const trigger = page.getByRole('button', { name: 'О приватности и проверке PEM', exact: true })
    const information = page.getByRole('dialog', { name: 'О приватности и проверке PEM' })
    await expect(
      page
        .locator('.local_note')
        .getByRole('button', { name: 'О приватности и проверке PEM', exact: true })
    ).toBeVisible()
    await expect(page.locator('header .information_trigger')).toHaveCount(0)
    await expect(information).not.toBeVisible()
    await trigger.getByText('Обработка локально в браузере', { exact: true }).click()
    await expect(information).toBeVisible()
    const panelBox = await information.boundingBox()
    const inset = width > 800 ? 24 : 16
    expect(panelBox.y).toBe(inset)
    expect(width - panelBox.x - panelBox.width).toBe(inset)
    await expect(information).toContainText('криптографическую проверку')
    await page.keyboard.press('Escape')
    await expect(information).not.toBeVisible()
    await expect(trigger).toBeFocused()
    await trigger.press('Enter')
    await expect(information).toBeVisible()
    await information.getByRole('button', { name: 'Закрыть информацию' }).click()
    await expect(information).not.toBeVisible()
    await trigger.locator('svg').click()
    await information.getByRole('link').click()
    await expect(page).toHaveURL(/#\/guide$/)
    await expect(information).not.toBeVisible()
  })
}
