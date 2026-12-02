import { motion, useScroll, useTransform } from 'framer-motion'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { useRef } from 'react'
import { getProduct, getAllProducts, collections } from '@/lib/catalog'
import { Reveal, ScrollWords, SplitHeading } from '@/components/ui/Reveal'
import { Marquee } from '@/components/ui/Marquee'
import { ProductImage } from '@/components/ui/ProductImage'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

const VALUES = [
  { n: '01', title: 'Scent first', body: 'Every product starts with the fragrance — then we build the shower gel, the lotion and the perfume around it so they layer perfectly.' },
  { n: '02', title: 'Care that counts', body: 'Our body care pairs perfume-grade scents with actives like glutathione, niacinamide, collagen and hyaluron.' },
  { n: '03', title: 'Joy on the shelf', body: 'Candy colours, holographic boxes, cheeky names. Beauty should make you smile before you even open it.' },
  { n: '04', title: 'Kind by default', body: 'Not tested on animals and proudly made in Thailand.' },
]

export function AboutPage() {
  useDocumentTitle('Our story')
  const ref = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -200])
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -380])
  const y3 = useTransform(scrollYProgress, [0, 1], [0, -120])
  const a = getProduct('love-me-more')!
  const b = getProduct('vanilla-danger')!
  const c = getProduct('wild-and-free')!
  const productCount = getAllProducts().length

  return (
    <div>
      <section ref={ref} className="relative min-h-[100svh] overflow-hidden pb-20 pt-16 md:pt-24">
        <div className="container-x relative z-10">
          <p className="eyebrow text-rose">( Our story )</p>
          <SplitHeading
            as="h1"
            immediate
            delay={0.3}
            text={'Made for the\nmain *character.*'}
            className="font-display mt-4 text-[clamp(56px,10vw,170px)] font-medium leading-[0.86]"
          />
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="mt-8 max-w-xl text-lg leading-relaxed text-ink-soft"
          >
            Kiss My Body is built on a simple idea: smelling amazing shouldn’t stop at a spritz. So we made the whole routine smell like your favourite perfume — from the first lather to the last lick of lotion.
          </motion.p>
        </div>

        <motion.div style={{ y: y1 }} className="absolute right-[4%] top-[18%] hidden w-[18vw] max-w-[260px] md:block" aria-hidden>
          <div className="aspect-[3/4] rotate-6 rounded-[32px] p-4" style={{ background: a.tint }}>
            <ProductImage product={a} size="thumb" className="h-full w-full object-contain" />
          </div>
        </motion.div>
        <motion.div style={{ y: y2 }} className="absolute bottom-[-6%] right-[22%] hidden w-[16vw] max-w-[230px] md:block" aria-hidden>
          <img src={b.images.thumb[0]} alt="" className="w-full -rotate-6" />
        </motion.div>
        <motion.div style={{ y: y3 }} className="absolute bottom-[4%] right-[2%] hidden w-[14vw] max-w-[200px] lg:block" aria-hidden>
          <img src={c.images.thumb[0]} alt="" className="w-full rotate-12" />
        </motion.div>
      </section>

      <div className="border-y border-ink/10 bg-white py-6 text-ink">
        <Marquee duration={35}>
          {collections.map((col) => (
            <span key={col.slug} className="flex items-center gap-8 px-4 font-display text-4xl md:text-6xl">
              {col.name}
              <span className="text-rose">✦</span>
            </span>
          ))}
        </Marquee>
      </div>

      <section className="container-x py-28 md:py-40">
        <ScrollWords
          className="mx-auto max-w-5xl text-center font-display text-[clamp(30px,4.4vw,64px)] leading-[1.1] tracking-[-0.02em]"
          text="We believe scent is a *mood,* a *memory* and a little bit of *magic.* Sweet one day, sultry the next — your fragrance should be as changeable as you are."
        />
      </section>

      <section className="container-x pb-24">
        <div className="grid gap-3 md:grid-cols-2">
          {VALUES.map((v, i) => (
            <Reveal key={v.n} delay={i * 0.08}>
              <div className="group relative h-full overflow-hidden rounded-[36px] border border-ink/8 bg-white p-8 transition-colors duration-500 hover:border-rose/40 md:p-10">
                <div className="relative">
                  <p className="font-display text-6xl text-rose">{v.n}</p>
                  <p className="mt-10 font-display text-4xl">{v.title}</p>
                  <p className="mt-3 max-w-md text-ink-soft">{v.body}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="container-x pb-28">
        <div className="grid gap-3 rounded-[40px] border border-ink/10 bg-white p-8 sm:grid-cols-3 md:p-14">
          {[
            { k: `${productCount}`, v: 'products' },
            { k: `${collections.length}`, v: 'collections' },
            { k: '4', v: 'ways to wear a scent' },
          ].map((s, i) => (
            <Reveal key={s.v} delay={i * 0.1} className="text-center">
              <p className="font-display text-[clamp(64px,9vw,140px)] leading-none">{s.k}</p>
              <p className="mt-2 font-bold text-ink-soft">{s.v}</p>
            </Reveal>
          ))}
        </div>
        <div className="mt-16 text-center">
          <SplitHeading text="Ready to find *yours?*" className="font-display text-[clamp(40px,6vw,96px)] font-medium leading-[0.92]" />
          <Link to="/shop" className="btn btn-primary mt-8 px-8 py-4">
            Shop all scents <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>
    </div>
  )
}
