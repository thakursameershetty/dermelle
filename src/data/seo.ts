import { products } from './products'

/** Title, description and share picture for each page. Used while browsing, and written into the built pages for search and link previews. */
export interface Seo { title: string; description: string; image?: string; hidden?: boolean }

const pages: Record<string, Seo> = {
  '/': { title: 'Dermelle | Skincare that works for your skin', description: 'Gentle, science-led care for dry and sensitive skin. Every ingredient listed. Every percentage shown.' },
  '/shop': { title: 'All skincare | Dermelle', description: 'Eight products in four colour-coded steps: cleanse, treat, moisturise and protect. Filter by skin concern, ingredient or price.' },
  '/sale': { title: 'Winter sale | Dermelle', description: 'The Dermelle winter sale. Gentle care for dry and sensitive skin, with every price already reduced.' },
  '/routines': { title: 'Routine builder | Dermelle', description: 'Four colours, four simple steps. See full routines for dry and sensitive skin, or start with one product.' },
  '/ingredients': { title: 'Every ingredient | Dermelle', description: 'What is inside each Dermelle product, how much of it there is, and what it does, in plain words.' },
  '/skin-check': { title: 'Skin check | Dermelle', description: 'Answer three quick questions and get a simple routine matched to your skin. No sign-up needed.' },
  '/help': { title: 'Help | Dermelle', description: 'Delivery, returns and answers to common questions about Dermelle.' },
  '/account': { title: 'Account | Dermelle', description: 'Your orders, wishlist and recently viewed products.', hidden: true },
  '/checkout': { title: 'Checkout | Dermelle', description: 'A demo checkout. No payment is taken.', hidden: true },
  ...Object.fromEntries(products.map(p => [`/product/${p.id}`, { title: `${p.name} | Dermelle`, description: p.description, image: `/share/${p.img}.jpg` }])),
}
export const seoPages = Object.keys(pages)
export const seoFor = (path: string): Seo => pages[path.replace(/(.)\/$/, '$1')] ?? { ...pages['/'], hidden: true }
