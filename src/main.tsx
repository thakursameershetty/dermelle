import { StrictMode, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, Outlet, RouterProvider, ScrollRestoration, useLocation } from 'react-router-dom'
import '@fontsource-variable/instrument-sans'
import './styles.css'
import { useSmoothScroll } from './lib/motion'
import { StoreProvider } from './store'
import { seoFor } from './data/seo'
import { Header } from './components/Header'
import { Footer } from './components/Footer'
import { CartTray, MobileMenu, SearchPanel, WishlistTray } from './components/Trays'
import { Home } from './pages/Home'
import { Collection, SalePage } from './pages/Collection'
import { Product } from './pages/Product'
import { SkinCheck } from './pages/SkinCheck'
import { Account } from './pages/Account'
import { Invoice } from './pages/Invoice'
import { Checkout, Help, Ingredients, NotFound, Routines } from './pages/More'

/** Keeps the description and page address right while people move between pages. Titles are set by each page. */
function usePageTags() {
  const { pathname } = useLocation()
  useEffect(() => {
    document.querySelector('meta[name=description]')?.setAttribute('content', seoFor(pathname).description)
    const link = document.querySelector<HTMLLinkElement>('link[rel=canonical]')
    if (link) link.href = new URL(pathname, link.href).href
  }, [pathname])
}

function Layout() {
  useSmoothScroll()
  usePageTags()
  return (
    <StoreProvider>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main" tabIndex={-1}><Outlet /></main>
      <Footer />
      <CartTray /><WishlistTray /><SearchPanel /><MobileMenu />
      <ScrollRestoration getKey={l => (l.key === 'default' ? l.pathname : l.key)} />
    </StoreProvider>
  )
}

const router = createBrowserRouter([{
  element: <Layout />, errorElement: <p style={{ padding: 40 }}>Something went wrong. <a href="/">Back to the homepage</a></p>,
  children: [
    { path: '/', element: <Home /> },
    { path: '/shop', element: <Collection /> },
    { path: '/sale', element: <SalePage /> },
    { path: '/product/:id', element: <Product /> },
    { path: '/ingredients', element: <Ingredients /> },
    { path: '/routines', element: <Routines /> },
    { path: '/skin-check', element: <SkinCheck /> },
    { path: '/checkout', element: <Checkout /> },
    { path: '/account', element: <Account /> },
    { path: '/account/invoice/:no', element: <Invoice /> },
    { path: '/help', element: <Help /> },
    { path: '*', element: <NotFound /> },
  ],
}])

createRoot(document.getElementById('root')!).render(<StrictMode><RouterProvider router={router} /></StrictMode>)
