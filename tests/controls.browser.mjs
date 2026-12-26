import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {createServer} from 'node:http'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright'

const demo = '/examples/controls.html'
const files = new Map([
  [demo, 'text/html'],
  ['/packages/interface/control.js', 'text/javascript'],
  ['/packages/interface/control.css', 'text/css'],
  ['/packages/styles/src/controls.css', 'text/css']
])
const server = createServer(async (req, res) => {
  if (!files.has(req.url)) return res.writeHead(404).end()
  try {
    const body = await readFile(new URL('..' + req.url, import.meta.url))
    res.writeHead(200, {'Content-Type':files.get(req.url) + '; charset=utf-8'}).end(body)
  } catch {
    res.writeHead(500).end()
  }
})

async function check(browser, width, url) {
  const page = await browser.newPage({viewport:{width, height:844}})
  page.setDefaultTimeout(5000)
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  await page.goto(url)
  const button = name => page.getByRole('button', {name, exact:true})
  const css = (el, key) => el.evaluate((node, key) => getComputedStyle(node)[key], key)
  const status = () => page.locator('#status').textContent()
  const press = key => page.keyboard.press(key)
  async function tab(el, outline) {
    await press('Tab')
    assert.ok(await el.evaluate(node => node.matches(':focus-visible')))
    assert.equal(await css(el, 'outlineWidth'), outline)
    assert.equal(await css(el, 'outlineStyle'), 'solid')
  }
  assert.deepEqual(errors, [])
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  const skip = page.locator('.vv-skip')
  assert.equal(await css(skip, 'top'), '-100px')
  await tab(skip, '3px')
  assert.equal(await css(skip, 'top'), '10px')
  const pause = button('一時停止')
  await tab(pause, '2px')
  assert.equal(await pause.getAttribute('type'), 'button')
  const path = el => el.locator('svg[aria-hidden="true"] path').getAttribute('d')
  const initial = await path(pause)
  await press('Enter')
  const play = button('再生')
  assert.equal(await play.getAttribute('title'), '再生')
  assert.notEqual(await path(play), initial)
  assert.match(await status(), /停止中/)
  await press('Space')
  assert.equal(await path(pause), initial)
  assert.match(await status(), /再生中/)
  for (const el of [pause, button('前へ'), button('次へ')]) {
    const box = await el.boundingBox()
    assert.ok(box.width >= 44 && box.height >= 44)
  }
  await tab(button('次へ'), '2px') // 無効な「前へ」を飛ばす
  assert.equal(await button('次へ').textContent(), '次へ')
  await button('次へ').click()
  assert.match(await status(), /^2 \/ 3/)
  await button('前へ').click()
  assert.match(await status(), /^1 \/ 3/)
  for (const [el, opacity] of [[button('前へ'), '0.45'], [button('保存'), '0.55']]) {
    assert.ok(await el.isDisabled())
    assert.equal(await css(el, 'opacity'), opacity)
    assert.equal(await css(el, 'cursor'), 'default')
    await el.evaluate(b => b.addEventListener('click', () => b.dataset.clicked = 'yes'))
    await el.scrollIntoViewIfNeeded()
    const box = await el.boundingBox()
    await page.mouse.click(box.x + box.width/2, box.y + box.height/2)
    assert.equal(await el.getAttribute('data-clicked'), null)
  }
  await page.mouse.move(1, 1)
  await page.getByLabel('見出し').fill('星座')
  await page.getByLabel('開始ページ').selectOption('3')
  await page.getByLabel('開始ページ').focus()
  const apply = page.getByRole('button', {name:/^反映\s*して確認$/})
  await tab(apply, '3px')
  assert.equal(await css(apply, 'backgroundColor'), 'rgb(53, 76, 61)')
  await apply.hover()
  assert.equal(await css(apply, 'backgroundColor'), 'rgb(38, 61, 48)')
  await press('Enter')
  assert.equal(await page.locator('#heading').textContent(), '星座')
  assert.match(await status(), /^3 \/ 3/)
  assert.ok(await button('次へ').isDisabled())
  const leak = await page.evaluate(() => {
    const links = [...document.querySelectorAll('link[rel=stylesheet],style[data-ui]')]
    if (links.length !== 2) throw Error('Missing stylesheets')
    const native = ['button','input','select','a','summary'].map(tag =>
      document.body.appendChild(document.createElement(tag)))
    const styles = () => native.map(el => {
      const s = getComputedStyle(el)
      return [s.font, s.padding, s.border, s.color, s.backgroundColor, s.cursor, s.touchAction]
    })
    const styled = styles()
    links.forEach(link => link.sheet.disabled = true)
    return JSON.stringify(styled) !== JSON.stringify(styles())
  })
  assert.equal(leak, false)
  assert.deepEqual(errors, [])
  await page.close()
  console.log('Controls OK', width, url)
}

const browser = await chromium.launch()
try {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve))
  const urls = ['http://127.0.0.1:' + server.address().port + demo]
  if (process.argv[2]) urls.push(pathToFileURL(process.argv[2]).href)
  for (const url of urls) for (const width of [390, 1440]) await check(browser, width, url)
} finally {
  server.close()
  await browser.close()
}
