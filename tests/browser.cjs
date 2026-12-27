const assert = require('node:assert/strict')
const { chromium } = require('playwright')
const base = process.env.TEST_BASE_URL || 'http://127.0.0.1:4173'

async function verify(browser, width, colorScheme) {
  const context = await browser.newContext({
    viewport: { width, height: width === 390 ? 844 : 900 },
    colorScheme,
    permissions: ['clipboard-read', 'clipboard-write']
  })
  try {
    const page = await context.newPage()
    const errors = []
    page.on('pageerror', error => errors.push(error.message))
    page.on('console', message => {
      if (message.type() === 'error') errors.push(message.text())
    })
    async function visit(path) {
      const response = await page.goto(base + path)
      assert.equal(response.status(), 200, path)
      await page.waitForFunction(() => {
        const app = document.querySelector('#__nuxt')?.__vue_app__
        return app && !app.config.globalProperties.$nuxt?.isHydrating
      })
    }
    await visit('/')
    assert.equal(await page.locator('html').getAttribute('lang'), 'ru')
    assert.ok(await page.title())
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href')
    assert.ok(canonical)
    assert.equal(await page.locator('meta[property="og:url"]').getAttribute('content'), canonical)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
    await page.keyboard.press('Tab')
    assert.ok(await page.evaluate(() => document.activeElement !== document.body))
    await page.getByRole('button', { name: 'Новое событие', exact: true }).filter({ visible: true }).first().click()
    const quick = page.getByPlaceholder('Замер завтра в 15:00')
    await quick.fill('Проверочная встреча завтра в 15:00')
    await quick.press('Enter')
    const title = page.getByPlaceholder('Новое событие')
    await title.waitFor()
    await page.waitForFunction(() => {
      const icon = document.querySelector('[aria-label="Выбрать дату начала"] [class*="outline-calendar-empty"]')
      if (!icon) return false
      const style = getComputedStyle(icon)
      return icon.getBoundingClientRect().width >= 16 && (style.maskImage !== 'none' || style.backgroundImage !== 'none')
    })
    assert.match(await title.inputValue(), /встреча/i)
    const eventName = 'Проверочная встреча с клиентом'
    await title.fill(eventName)
    await page.getByPlaceholder('Заметки').fill('Согласовать замер')
    const [created] = await Promise.all([
      page.waitForResponse(response => response.url().endsWith('/api/events') && response.request().method() === 'POST'),
      page.getByRole('button', { name: 'Готово', exact: true }).click()
    ])
    assert.equal(created.status(), 201)
    const event = await created.json()
    await visit('/day/' + event.start.slice(0, 10))
    const saved = page.locator('[data-event]').filter({ hasText: eventName }).first()
    await saved.click()
    assert.equal(await page.getByPlaceholder('Заметки').inputValue(), 'Согласовать замер')
    const calendar = page.getByRole('combobox', { name: 'Календарь' })
    await calendar.click()
    const personal = event.calendarId !== 'personal'
    const [changed] = await Promise.all([
      page.waitForResponse(r => r.url().includes('/api/events/') && r.request().method() === 'PATCH'),
      page.getByRole('option', { name: personal ? 'Личное' : 'Монтажи' }).click()
    ])
    assert.ok(changed.ok())
    assert.equal(changed.request().postDataJSON().calendarId, personal ? 'personal' : 'work')
    const minute = page.getByRole('spinbutton').last()
    const [edited] = await Promise.all([
      page.waitForResponse(r => r.url().includes('/api/events/') && r.request().method() === 'PATCH'),
      minute.press('ArrowUp')
    ])
    assert.ok(edited.ok())
    assert.notEqual(edited.request().postDataJSON().end, event.end)
    const request = page.getByRole('button', { name: 'Удалить событие' })
    const confirm = page.getByRole('dialog', { name: 'Удалить событие?' })
    await request.click()
    await confirm.getByRole('button', { name: 'Отмена' }).click()
    await confirm.waitFor({ state: 'hidden' })
    await saved.waitFor()
    if (!await request.isVisible()) await saved.click()
    await request.click()
    const [deleted] = await Promise.all([
      page.waitForResponse(response => response.url().includes('/api/events/') && response.request().method() === 'DELETE'),
      confirm.getByRole('button', { name: 'Удалить', exact: true }).click()
    ])
    assert.ok(deleted.ok())
    await saved.waitFor({ state: 'detached' })
    await visit('/day/' + event.start.slice(0, 10))
    assert.equal(await saved.count(), 0)
    if (width === 1440) await verifyWeek(page, width)
    assert.deepEqual(errors, [])
    console.log('PASS', width, colorScheme)
  } finally {
    await context.close()
  }
}

async function verifyWeek(page, width) {
  await page.route('**/api/events?*', route => {
    const start = new Date(new URL(route.request().url()).searchParams.get('start'))
    start.setUTCDate(start.getUTCDate() + 2)
    const day = start.toISOString().slice(0, 10)
    return route.fulfill({
      json: Array.from({ length: 7 }, (_, i) => ({
        id: 'visit-' + i,
        title: 'Выезд ' + (i + 1),
        calendarId: 'work',
        start: day + 'T12:00:00',
        end: day + 'T13:00:00'
      }))
    })
  })
  await page.goto(base + '/week/2026-12-28')
  await page.waitForFunction(() => document.querySelector('#__nuxt')?.__vue_app__?.config.globalProperties.$nuxt?.isHydrating === false)
  await page.getByText(/Изменения видны только вам/).waitFor()
  await page.getByRole('button', { name: /^Выбрать дату,/ }).click()
  await page.getByRole('dialog').locator('[data-value="2027-01-04"]').click()
  await page.waitForURL('**/week/2027-01-04')
  const group = page.getByRole('button', { name: /^Показать события: 7/ })
  await group.scrollIntoViewIfNeeded()
  assert.equal(await page.locator('[data-day-column]').count(), width < 640 ? 3 : 7)
  const tabs = page.getByRole('tab')
  assert.equal(await tabs.count(), 4)
  assert.ok(await tabs.evaluateAll(items => items.every(el => {
    const { width, height, left, right } = el.getBoundingClientRect()
    return width >= 40 && height >= 40 && left >= 0 && right <= innerWidth
  })), 'View tabs must fit the viewport and measure at least 40 × 40 CSS pixels')
  assert.equal(await tabs.nth(1).getAttribute('aria-selected'), 'true')
  assert.match(await group.innerText(), /\+6/)
  await group.press('Enter')
  const last = page.getByRole('menuitem').filter({ hasText: 'Выезд 7' })
  await last.waitFor()
  assert.equal(await page.getByRole('menuitem').count(), 7)
  await last.click()
  const title = page.getByPlaceholder('Новое событие')
  await title.waitFor()
  assert.equal(await title.inputValue(), 'Выезд 7')
  const done = page.getByRole('button', { name: 'Готово', exact: true })
  if (width <= 390) {
    await page.waitForFunction(() => {
      const dialog = document.querySelector('form')?.closest('[role=dialog]')
      if (!dialog) return false
      const rect = dialog.getBoundingClientRect()
      return rect.left >= 0 && rect.right <= innerWidth && rect.top >= 0 && rect.bottom <= innerHeight
        && dialog.scrollHeight <= dialog.clientHeight + 1
    })
  }
  await page.getByRole('button', { name: 'Удалить событие' }).click()
  await page.getByRole('dialog', { name: 'Удалить событие?' }).getByRole('button', { name: 'Отмена' }).click()
  await done.click()
  await group.waitFor()
  await page.unroute('**/api/events?*')
  if (width === 1440) {
    for (const name of ['Монтажи', 'Личное', 'Проектирование']) {
      await page.getByText(name, { exact: true }).filter({ visible: true }).first().click()
      assert.equal(await page.getByRole('checkbox', { name, exact: true }).getAttribute('aria-checked'), 'false')
    }
    await page.getByRole('button', { name: 'Показать все' }).click()
    await group.waitFor()
  }
  await tabs.nth(3).click()
  const months = page.locator('[data-month]')
  await months.first().waitFor()
  assert.equal(await months.count(), 12)
  assert.ok(await months.first().locator('a[href*="/day/"]').first().evaluate(el => el.offsetWidth >= 18))
}

async function verifyTouchInspector(browser, width) {
  const context = await browser.newContext({
    viewport: { width, height: 780 },
    isMobile: true,
    hasTouch: true
  })
  try {
    const page = await context.newPage()
    // Mid-week gives the original side-anchored popover too little room on either side.
    await verifyWeek(page, width)
    await page.goto(base + '/month/2026-12-04')
    await page.waitForFunction(() => {
      const app = document.querySelector('#__nuxt')?.__vue_app__
      return app && !app.config.globalProperties.$nuxt?.isHydrating
    })
    await page.getByRole('button', { name: 'Новое событие', exact: true }).filter({ visible: true }).first().tap()
    const quick = page.getByPlaceholder('Замер завтра в 15:00')
    await quick.waitFor()
    const quickMenu = page.locator('[data-reka-popper-content-wrapper]').filter({ has: quick })
    await quickMenu.getByRole('button', { name: /Новое событие/ }).tap()

    const title = page.getByPlaceholder('Новое событие')
    const form = page.locator('form').filter({ has: title })
    const done = form.getByRole('button', { name: 'Готово', exact: true })
    await done.waitFor()
    for (const control of [title, form.getByPlaceholder('Заметки'), done]) {
      const bounds = await control.boundingBox()
      assert.ok(bounds && bounds.x >= 0 && bounds.x + bounds.width <= width, 'Поля и действия помещаются на экране')
    }
    await title.fill('Замер с телефона')
    await form.getByPlaceholder('Заметки').fill('Уточнить ширину окна')
    const [saved] = await Promise.all([
      page.waitForResponse(r => r.url().endsWith('/api/events') && r.request().method() === 'POST'),
      done.tap()
    ])
    assert.equal(saved.status(), 201)
    assert.equal((await saved.json()).description, 'Уточнить ширину окна')
    await form.waitFor({ state: 'detached' })
    console.log('PASS touch inspector', width)
  } finally {
    await context.close()
  }
}

async function verifyMissingPage(browser, colorScheme) {
  const page = await browser.newPage({ colorScheme })
  try {
    const response = await page.goto(base + '/audit-missing-route')
    assert.equal(response.status(), 404)
    await page.getByRole('heading', { name: 'Страница не найдена', exact: true }).waitFor()
    await page.locator('html.' + colorScheme).waitFor()

    const preference = colorScheme === 'light' ? 'dark' : 'light'
    await page.evaluate(theme => localStorage.setItem('b24-calendar-color-mode', theme), preference)
    assert.equal((await page.reload()).status(), 404)
    await page.locator('html.' + preference).waitFor()
    await page.getByRole('link', { name: 'На главную', exact: true }).click()
    await page.waitForURL(base + '/')
    await page.locator('html.' + preference).waitFor()
  } finally {
    await page.close()
  }
}

async function verifySitemap(browser) {
  const page = await browser.newPage()
  try {
    const sitemap = await page.request.get(base + '/sitemap.xml')
    assert.equal(sitemap.status(), 200)
    const urls = await page.evaluate(xml => {
      const doc = new DOMParser().parseFromString(xml, 'application/xml')
      return Array.from(doc.querySelectorAll('url > loc'), el => el.textContent.trim())
    }, await sitemap.text())
    assert.ok(urls.length > 0)
    for (const url of urls) {
      const { pathname, search } = new URL(url)
      const response = await page.request.get(base + pathname + search, { maxRedirects: 0 })
      assert.equal(response.status(), 200, url)
    }
  } finally {
    await page.close()
  }
}

async function run() {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH })
  try {
    await verifySitemap(browser)
    for (const theme of ['light', 'dark']) await verifyMissingPage(browser, theme)
    for (const width of [320, 390]) await verifyTouchInspector(browser, width)
    for (const width of [390, 1440]) {
      for (const theme of ['light', 'dark']) await verify(browser, width, theme)
    }
  } finally {
    await browser.close()
  }
}

run().catch(error => { console.error(error); process.exitCode = 1 })
