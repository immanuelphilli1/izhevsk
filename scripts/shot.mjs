// Screenshot a route with the locally installed Chrome (for design QA).
// Usage: node scripts/shot.mjs <url> <out.png> [width=1440] [light|dark] [fullPage=true]
import puppeteer from 'puppeteer-core'

const [url, out, width = '1440', theme = 'light', full = 'true'] = process.argv.slice(2)
const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--hide-scrollbars'],
})
try {
  const page = await browser.newPage()
  await page.setViewport({ width: Number(width), height: Number(width) < 768 ? 812 : 900, deviceScaleFactor: 1 })
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: theme }])
  const errors = []
  page.on('pageerror', (e) => errors.push(e.message))
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()))
  const u = new URL(url)
  u.searchParams.set('theme', theme)
  await page.goto(u.href, { waitUntil: 'networkidle0', timeout: 30000 })
  await page.evaluate(() => document.fonts.ready)
  await new Promise((r) => setTimeout(r, 400))
  await page.screenshot({ path: out, fullPage: full === 'true' })
  if (errors.length) console.log('PAGE ERRORS:\n' + errors.join('\n'))
  console.log('saved', out)
} finally {
  await browser.close()
}
