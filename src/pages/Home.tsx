import { Hero } from '@/components/home/Hero'
import { TrustBar } from '@/components/home/TrustBar'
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
      <TrustBar />
      {/* products come straight after the hero, within about two screens */}
      <Favourites />
      <Statement />
      <CollectionsRail />
      <ProductCarousel />
      <GiftBouquets />
    </>
  )
}
