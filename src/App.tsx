import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { RootLayout } from '@/components/layout/RootLayout'
import { HomePage } from '@/pages/Home'
import { ShopPage } from '@/pages/Shop'
import { ProductPage } from '@/pages/Product'
import { CollectionPage } from '@/pages/Collection'
import { AboutPage } from '@/pages/About'
import { ContactPage } from '@/pages/Contact'
import { WishlistPage } from '@/pages/Wishlist'
import { CheckoutPage } from '@/pages/Checkout'
import { NotFoundPage } from '@/pages/NotFound'
import { AdminLayout } from '@/admin/AdminLayout'
import { Dashboard } from '@/admin/Dashboard'
import { Products } from '@/admin/Products'
import { ProductForm } from '@/admin/ProductForm'
import { Orders } from '@/admin/Orders'
import { Coupons } from '@/admin/Coupons'

const router = createBrowserRouter([
  // Admin panel: only reachable by typing /admin. NO login yet — add auth before going live.
  {
    path: 'admin',
    element: <AdminLayout />,
    children: [
      { index: true, element: <Dashboard /> },
      { path: 'products', element: <Products /> },
      { path: 'products/new', element: <ProductForm /> },
      { path: 'products/:slug', element: <ProductForm key="edit" /> },
      { path: 'orders', element: <Orders /> },
      { path: 'coupons', element: <Coupons /> },
    ],
  },
  {
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'shop', element: <ShopPage /> },
      { path: 'product/:slug', element: <ProductPage /> },
      { path: 'collections/:slug', element: <CollectionPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'contact', element: <ContactPage /> },
      { path: 'wishlist', element: <WishlistPage /> },
      { path: 'checkout', element: <CheckoutPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])

export default function App() {
  return <RouterProvider router={router} />
}
