import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const OUT = '/tmp/apideck-website/public/samples'
mkdirSync(OUT, { recursive: true })

const browser = await chromium.launch()
const ctx = await browser.newContext({
  viewport: { width: 1664, height: 1248 },
  deviceScaleFactor: 2
})
const page = await ctx.newPage()

const shoot = async (url, file, clip) => {
  await page.goto(url, { waitUntil: 'networkidle' })
  await page.waitForTimeout(900)
  await page.screenshot({
    path: `${OUT}/${file}`,
    clip,
    type: 'png',
    omitBackground: false
  })
  console.log('saved', file)
}

// 1. Carousel preview: 2x 757x568 ≈ 1514x1136
await shoot('https://hris.apideck.dev/sync', 'hris-preview@2x.png', {
  x: 0,
  y: 0,
  width: 1514,
  height: 1136
})

// 2. CTA preview: 2x 358x236 ≈ 716x472
await shoot('https://hris.apideck.dev/', 'hris-preview-cta@2x.png', {
  x: 50,
  y: 80,
  width: 716,
  height: 472
})

// Wider viewport for the big preview
await page.setViewportSize({ width: 1664, height: 946 })
// 3. Big preview: 3328x1892 (we render 1664x946 at deviceScaleFactor 2)
await shoot('https://hris.apideck.dev/', 'hris@2x.png', {
  x: 0,
  y: 0,
  width: 1664,
  height: 946
})

await browser.close()
