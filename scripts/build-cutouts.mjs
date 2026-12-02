/**
 * Removes the plain white studio background from selected JPG packshots and
 * writes transparent WebP cut-outs to /public/img/cutout/<slug>.webp
 *
 * How: flood-fill from the image border through near-white pixels (so white
 * areas *inside* the product, e.g. a white cap, are kept), then soften the
 * edge so there's no white fringe.
 *
 * Run with:  npm run cutouts
 */
import sharp from 'sharp'
import fs from 'node:fs/promises'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const SRC = path.join(ROOT, 'raw-assets', 'jpg')
const OUT = path.join(ROOT, 'public', 'img', 'cutout')

const FILES = {
  'crazy-in-love-shower-gel': 'KMB_NEW_ShowerGel-05.jpg',
  'crazy-in-love-lotion': 'KMB_NEW_PL-CrazyinLove-01.jpg',
  'sweet-poison-shower-gel': 'KMB_NEW_ShowerGel-01.jpg',
  'sweet-poison-lotion': 'KMB_NEW_PL-SweetPoison-01.jpg',
  'lost-in-paradise-shower-gel': 'KMB_NEW_ShowerGel-03.jpg',
  'lost-in-paradise-lotion': 'KMB_NEW_PL-LostinParadise-01.jpg',
  'sweet-vanilla-cotton-shower-gel': 'KMB_NEW_ShowerGel-07.jpg',
  'sweet-vanilla-cotton-lotion': 'KMB_NEW_PL-SweetVanillaCotton-01.jpg',
  'apple-sherbet-shower-gel': 'Perfume Shower Gel Apple Sherbet Front 880x880.jpg',
  'apple-sherbet-lotion': 'APPLE SHERBET PERFUME LOTION FRONT 880x880.jpg',
  'caramel-creamy-shower-gel': 'Perfume Shower Gel Caramel Creamy Front 880x880.jpg',
  'caramel-creamy-lotion': 'CARAMEL CREAMY PERFUME LOTION FRONT 880x880.jpg',
  'sundae-whip-lotion': 'SUNDAE WHIP PREFUME LOTION FRONT 880x880.jpg',
}

/** pixel counts as background if it is this close to pure white */
const BG_MIN = 246
const BG_CHROMA = 10

await fs.mkdir(OUT, { recursive: true })

/** Flood-fill the white background away; returns a trimmed RGBA sharp image. */
async function removeWhiteBackground(srcPath, { bgMin = BG_MIN, chroma = BG_CHROMA, fillHoles = false } = {}) {
  const { data, info } = await sharp(srcPath).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { width: W, height: H } = info
  const px = (i) => [data[i * 4], data[i * 4 + 1], data[i * 4 + 2]]
  const isBg = (i) => {
    const [r, g, b] = px(i)
    const mn = Math.min(r, g, b)
    return mn >= bgMin && Math.max(r, g, b) - mn <= chroma
  }

  // 1. flood fill from the border
  const bg = new Uint8Array(W * H)
  const stack = []
  for (let x = 0; x < W; x++) stack.push(x, (H - 1) * W + x)
  for (let y = 0; y < H; y++) stack.push(y * W, y * W + W - 1)
  while (stack.length) {
    const i = stack.pop()
    if (bg[i] || !isBg(i)) continue
    bg[i] = 1
    const x = i % W
    const y = (i / W) | 0
    if (x > 0) stack.push(i - 1)
    if (x < W - 1) stack.push(i + 1)
    if (y > 0) stack.push(i - W)
    if (y < H - 1) stack.push(i + W)
  }

  // 1b. optionally also clear enclosed white areas (e.g. the gap between thumb and
  //     fingers). Only large regions — small ones are highlights we want to keep.
  if (fillHoles) {
    const seen = new Uint8Array(W * H)
    for (let start = 0; start < W * H; start++) {
      if (bg[start] || seen[start] || !isBg(start)) continue
      const region = []
      const st = [start]
      seen[start] = 1
      while (st.length) {
        const i = st.pop()
        region.push(i)
        const x = i % W
        for (const n of [x > 0 ? i - 1 : -1, x < W - 1 ? i + 1 : -1, i - W, i + W]) {
          if (n < 0 || n >= W * H || seen[n] || bg[n] || !isBg(n)) continue
          seen[n] = 1
          st.push(n)
        }
      }
      if (region.length > 600) for (const i of region) bg[i] = 1
    }
  }

  // 2. alpha: background = 0; pixels touching the background get a soft edge
  //    based on how white they are (removes the white halo)
  for (let i = 0; i < W * H; i++) {
    if (bg[i]) {
      data[i * 4 + 3] = 0
      continue
    }
    const x = i % W
    const y = (i / W) | 0
    let edge = false
    for (let dy = -2; dy <= 2 && !edge; dy++)
      for (let dx = -2; dx <= 2 && !edge; dx++) {
        const nx = x + dx
        const ny = y + dy
        if (nx >= 0 && ny >= 0 && nx < W && ny < H && bg[ny * W + nx]) edge = true
      }
    if (edge) {
      const [r, g, b] = px(i)
      const whiteness = Math.min(r, g, b) / 255 // 1 = white
      const a = Math.max(0, Math.min(1, (1 - whiteness) / 0.18))
      data[i * 4 + 3] = Math.round(255 * Math.max(a, 0.15))
    }
  }

  const trimmed = await sharp(data, { raw: { width: W, height: H, channels: 4 } })
    .trim({ threshold: 1 }) // crop empty transparent margins
    .png()
    .toBuffer()
  return sharp(trimmed)
}

for (const [slug, file] of Object.entries(FILES)) {
  const img = await removeWhiteBackground(path.join(SRC, file))
  await img
    .resize({ width: 900, height: 900, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 85, alphaQuality: 90, effort: 5 })
    .toFile(path.join(OUT, `${slug}.webp`))
  console.log('✓', slug)
}

/* ── Hands for the philosophy section ──────────────────────────────────────
   Also records where each index fingertip sits (as a fraction of the image),
   so the page can make the two fingertips meet exactly. */
const HANDS_SRC = path.join(ROOT, 'raw-assets', 'hands')
const HANDS_OUT = path.join(ROOT, 'public', 'img', 'hands')
await fs.mkdir(HANDS_OUT, { recursive: true })
const hands = {}
for (const side of ['left', 'right']) {
  // the palm photo has faint off-white noise, so it gets a looser threshold and no hole filling
  const opts = side === 'left' ? { bgMin: 238, chroma: 16, fillHoles: true } : { bgMin: 222, chroma: 20, fillHoles: false }
  const img = await removeWhiteBackground(path.join(HANDS_SRC, `hand-${side}.webp`), opts)
  const { data, info } = await img.clone().raw().toBuffer({ resolveWithObject: true })
  // fingertip = the opaque pixel furthest toward the other hand
  let tipX = side === 'left' ? -1 : Infinity
  let tipY = 0
  for (let y = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++) {
      if (data[(y * info.width + x) * 4 + 3] < 160) continue
      if ((side === 'left' && x > tipX) || (side === 'right' && x < tipX)) {
        tipX = x
        tipY = y
      }
    }
  hands[side] = { width: info.width, height: info.height, tipY: +(tipY / info.height).toFixed(4) }
  await img.webp({ quality: 85, alphaQuality: 90, effort: 5 }).toFile(path.join(HANDS_OUT, `hand-${side}.webp`))
  console.log('✓ hand', side, hands[side])
}
await fs.writeFile(
  path.join(ROOT, 'src', 'data', 'hands.generated.ts'),
  `// AUTO-GENERATED by scripts/build-cutouts.mjs — do not edit by hand.
/** tipY = fingertip height as a fraction of the image height (fingertip sits on the inner edge) */
export const hands = ${JSON.stringify(hands, null, 2)} as const
`,
)
