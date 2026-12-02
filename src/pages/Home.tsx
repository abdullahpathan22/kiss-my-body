import { Hero } from '@/components/home/Hero'
import { Statement } from '@/components/home/Statement'
import { CollectionsRail } from '@/components/home/CollectionsRail'
import { Favourites } from '@/components/home/Favourites'
import { ProductCarousel } from '@/components/home/ProductCarousel'
import { GiftBouquets } from '@/components/home/GiftBouquets'
import { useDocumentTitle } from '@/hooks/useDocumentTitle'

export function HomePage() {
  useDocumentTitle()
  return (
    <>
      <Hero />
      <Statement />
      <CollectionsRail />
      <Favourites />
      <ProductCarousel />
      <GiftBouquets />
    </>
  )
}
