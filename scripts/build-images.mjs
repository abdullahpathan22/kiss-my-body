/**
 * Converts the original packshots in /raw-assets into optimised WebP files
 * in /public/img and writes a typed manifest to src/data/images.generated.ts.
 *
 * Run with:  npm run images
 */
import sharp from 'sharp'
import fs from 'node:fs/promises'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const SRC = path.join(ROOT, 'raw-assets')
const OUT = path.join(ROOT, 'public', 'img')

const btf = (f) => `btf/${f}`
const sx = (c, f) => `sexilicious/${c}/${f}`
const jpg = (f) => `jpg/${f}`

/** slug -> ordered list of source images (first = hero shot) */
const manifest = {
  // ── Back to the Future · Eau de Parfum ─────────────────────────────
  'dare-and-desire': [btf('KMB_BTF_DD.png'), btf('KMB_BTF_3Dpackshot-DD.png'), btf('KMB_BTF_3Dpackshot_Front-03.png'), btf('KMB_BTF_3Dpackshot_Back-03.png'), btf('KMB_BTF_Box_DD.png')],
  'nude-and-naked-intense': [btf('KMB_BTF_KINN.png'), btf('KMB_BTF_3Dpackshot-KINN.png'), btf('KMB_BTF_3Dpackshot_Front-05.png'), btf('KMB_BTF_3Dpackshot_Back-05.png'), btf('KMB_BTF_Box_KINN.png')],
  'soul-and-sun': [btf('KMB_BTF_SS.png'), btf('KMB_BTF_3Dpackshot-SS.png'), btf('KMB_BTF_3Dpackshot_Front-01.png'), btf('KMB_BTF_3Dpackshot_Back-01.png'), btf('KMB_BTF_Box_SS.png')],
  'wild-and-free': [btf('KMB_BTF_WF.png'), btf('KMB_BTF_3Dpackshot-WF.png'), btf('KMB_BTF_3Dpackshot_Front-02.png'), btf('KMB_BTF_3Dpackshot_Back-02.png'), btf('KMB_BTF_Box_WF.png')],

  // ── The Sexilicious Collection · Eau de Parfum ─────────────────────
  'candy-lust': [sx('candy-lust', 'KMB_EDP-02.png'), sx('candy-lust', 'KMB_EDP_OpenCap-03.png'), sx('candy-lust', 'EDP_Packshot-box1.png'), sx('candy-lust', 'EDP_openbox-02.png'), sx('candy-lust', 'KMB_EDP_OpenCap-06.png'), sx('candy-lust', 'KMB_EDP_Back-03.png'), sx('candy-lust', 'EDP_Packshot-boxtop-01.png'), sx('candy-lust', 'EDP_Packshot-boxback-03.png')],
  'gelato-kiss': [sx('gelato-kiss', 'KMB_EDP-01.png'), sx('gelato-kiss', 'KMB_EDP_OpenCap-01.png'), sx('gelato-kiss', 'EDP_Packshot-box2.png'), sx('gelato-kiss', 'EDP_openbox-03.png'), sx('gelato-kiss', 'KMB_EDP_OpenCap-04.png'), sx('gelato-kiss', 'KMB_EDP_Back-01.png'), sx('gelato-kiss', 'EDP_Packshot-boxtop-03.png'), sx('gelato-kiss', 'EDP_Packshot-boxback-01.png')],
  'vanilla-danger': [sx('vanilla-danger', 'KMB_EDP-03.png'), sx('vanilla-danger', 'KMB_EDP_OpenCap-02.png'), sx('vanilla-danger', 'EDP_Packshot-box3.png'), sx('vanilla-danger', 'EDP_openbox-01.png'), sx('vanilla-danger', 'KMB_EDP_OpenCap-05.png'), sx('vanilla-danger', 'KMB_EDP_Back-02.png'), sx('vanilla-danger', 'EDP_Packshot-boxtop-02.png'), sx('vanilla-danger', 'EDP_Packshot-boxback-02.png')],

  // ── Gourmand · Eau de Toilette 88 ml ───────────────────────────────
  'apple-sherbet-edt': [jpg('KMB Packshot Gourmand-01.jpg'), jpg('KMB Packshot Gourmand_back-09.jpg')],
  'caramel-creamy-edt': [jpg('KMB Packshot Gourmand-03.jpg'), jpg('KMB Packshot Gourmand_back-11.jpg')],
  'sundae-whip-edt': [jpg('KMB Packshot Gourmand-02.jpg'), jpg('KMB Packshot Gourmand_back-10.jpg')],
  // ── Gourmand · Perfume Lotion 200 g ────────────────────────────────
  'apple-sherbet-lotion': [jpg('APPLE SHERBET PERFUME LOTION FRONT 880x880.jpg'), jpg('APPLE SHERBET PERFUME LOTION BACK 880x880.jpg')],
  'caramel-creamy-lotion': [jpg('CARAMEL CREAMY PERFUME LOTION FRONT 880x880.jpg'), jpg('CARAMEL CREAMY PERFUME LOTION BACK 880x880.jpg')],
  'sundae-whip-lotion': [jpg('SUNDAE WHIP PREFUME LOTION FRONT 880x880.jpg'), jpg('SUNDAE WHIP PERFUME LOTION BACK 880x880.jpg')],
  // ── Gourmand · Perfume Shower Gel 380 ml ───────────────────────────
  'apple-sherbet-shower-gel': [jpg('Perfume Shower Gel Apple Sherbet Front 880x880.jpg'), jpg('Perfume Shower Gel Apple Sherbet Back 880x880.jpg')],
  'caramel-creamy-shower-gel': [jpg('Perfume Shower Gel Caramel Creamy Front 880x880.jpg'), jpg('Perfume Shower Gel Caramel Creamy Back 880x880.jpg')],

  // ── Signature · Eau de Toilette 80 ml ──────────────────────────────
  'crazy-in-love-edt': [jpg('KMB_NEW_CrazyinLove-01.jpg'), jpg('KMB_NEW_CrazyinLove-02.jpg')],
  'sweet-vanilla-cotton-edt': [jpg('KMB_NEW_SweetVanillaCotton-01.jpg'), jpg('KMB_NEW_SweetVanillaCotton-02.jpg')],
  'lost-in-paradise-edt': [jpg('KMB_NEW_LostinParadise-01.jpg'), jpg('KMB_NEW_LostinParadise-02.jpg')],
  'sweet-poison-edt': [jpg('KMB_NEW_SweetPoison-01.jpg'), jpg('KMB_NEW_SweetPoison-02.jpg')],
  // ── Signature · Perfume Lotion 200 g ───────────────────────────────
  'crazy-in-love-lotion': [jpg('KMB_NEW_PL-CrazyinLove-01.jpg'), jpg('KMB_NEW_PL-CrazyinLove-02.jpg')],
  'sweet-vanilla-cotton-lotion': [jpg('KMB_NEW_PL-SweetVanillaCotton-01.jpg'), jpg('KMB_NEW_PL-SweetVanillaCotton-02.jpg')],
  'lost-in-paradise-lotion': [jpg('KMB_NEW_PL-LostinParadise-01.jpg'), jpg('KMB_NEW_PL-LostinParadise-02.jpg')],
  'sweet-poison-lotion': [jpg('KMB_NEW_PL-SweetPoison-01.jpg'), jpg('KMB_NEW_PL-SweetPoison-02.jpg')],
  // ── Signature · Perfume Shower Gel 380 ml ──────────────────────────
  'crazy-in-love-shower-gel': [jpg('KMB_NEW_ShowerGel-05.jpg'), jpg('KMB_NEW_ShowerGel-06.jpg')],
  'sweet-vanilla-cotton-shower-gel': [jpg('KMB_NEW_ShowerGel-07.jpg'), jpg('KMB_NEW_ShowerGel-08.jpg')],
  'lost-in-paradise-shower-gel': [jpg('KMB_NEW_ShowerGel-03.jpg'), jpg('KMB_NEW_ShowerGel-04.jpg')],
  'sweet-poison-shower-gel': [jpg('KMB_NEW_ShowerGel-01.jpg'), jpg('KMB_NEW_ShowerGel-02.jpg')],

  // ── Mood · Eau de Toilette 88 ml ───────────────────────────────────
  'boom-boom-girl': [jpg('EDT_Boom880x880-01.jpg'), jpg('EDT_Boom880x880-02.jpg')],
  'kiss-me-harder': [jpg('KMB_EDT-KMH.jpg'), jpg('KMB_EDT-KMH_B.jpg')],
  'love-me-more': [jpg('KMB_EDT-LMM.jpg'), jpg('KMB_EDT-LMM_B.jpg')],
}

const SIZES = [
  { suffix: '', width: 1000, quality: 82 },
  { suffix: '-sm', width: 520, quality: 78 },
]

await fs.rm(OUT, { recursive: true, force: true })
await fs.mkdir(OUT, { recursive: true })

const generated = {}
let count = 0
for (const [slug, files] of Object.entries(manifest)) {
  const entry = { alpha: files[0].endsWith('.png'), full: [], thumb: [] }
  for (let i = 0; i < files.length; i++) {
    const src = path.join(SRC, files[i])
    const meta = await sharp(src).metadata()
    for (const s of SIZES) {
      const name = `${slug}-${i + 1}${s.suffix}.webp`
      await sharp(src)
        .resize({ width: Math.min(s.width, meta.width ?? s.width), withoutEnlargement: true })
        .webp({ quality: s.quality, alphaQuality: 90, effort: 5 })
        .toFile(path.join(OUT, name))
      ;(s.suffix ? entry.thumb : entry.full).push(`/img/${name}`)
      count++
    }
  }
  generated[slug] = entry
}

const ts = `// AUTO-GENERATED by scripts/build-images.mjs — do not edit by hand.
export interface ProductImageSet {
  /** true when the image has a transparent background (PNG source) */
  alpha: boolean
  full: string[]
  thumb: string[]
}

export const productImages = ${JSON.stringify(generated, null, 2)} as const satisfies Record<string, ProductImageSet>

export type ImageSlug = keyof typeof productImages
`
await fs.writeFile(path.join(ROOT, 'src', 'data', 'images.generated.ts'), ts)
console.log(`✓ wrote ${count} images for ${Object.keys(manifest).length} products`)
