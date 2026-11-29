export async function selectComponent(page, id) {
  const selector = page.locator('#component_select')
  if (await selector.isVisible()) {
    await selector.selectOption(id)
  } else {
    await page.locator(`[data-component="${id}"]`).click()
  }
}

export async function fillComponent(page, id, text) {
  await selectComponent(page, id)
  await page.locator(`#${id}`).fill(text)
}
