import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { seoFor, seoPages, type Seo } from './src/data/seo'

// Vercel provides the live address while building. The fallback is used everywhere else.
const site = `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? 'dermelle-pi.vercel.app'}`
const safe = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

const head = (path: string, { title, description, image = '/share/home.jpg', hidden }: Seo) => [
  `<title>${safe(title)}</title>`,
  `<meta name="description" content="${safe(description)}" />`,
  `<link rel="canonical" href="${site}${path}" />`,
  hidden ? '<meta name="robots" content="noindex" />' : '',
  ...Object.entries({
    'og:type': 'website', 'og:site_name': 'Dermelle', 'og:locale': 'en_IN', 'og:title': title, 'og:description': description, 'og:url': site + path,
    'og:image': site + image, 'og:image:type': 'image/jpeg', 'og:image:width': '1200', 'og:image:height': '630', 'og:image:alt': title,
  }).map(([k, v]) => `<meta property="${k}" content="${safe(v)}" />`),
  '<meta name="twitter:card" content="summary_large_image" />',
].filter(Boolean).join('\n    ')

/** Link previews never run the app, so every page gets its own file with its own tags. */
const pageTags = (): Plugin => {
  let out = 'dist'
  return {
    name: 'page-tags',
    configResolved: c => { out = c.build.outDir },
    transformIndexHtml: (html, ctx) => (ctx.server ? html.replace('<!--seo-->', head('/', seoFor('/'))) : html),
    closeBundle() {
      const base = readFileSync(join(out, 'index.html'), 'utf8')
      if (!base.includes('<!--seo-->')) throw new Error('index.html needs the <!--seo--> marker')
      for (const path of seoPages) {
        mkdirSync(join(out, path), { recursive: true })
        writeFileSync(join(out, path, 'index.html'), base.replace('<!--seo-->', head(path, seoFor(path))))
      }
      const open = seoPages.filter(p => !seoFor(p).hidden)
      writeFileSync(join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${open.map(p => `  <url><loc>${site}${p}</loc></url>`).join('\n')}\n</urlset>\n`)
      writeFileSync(join(out, 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${site}/sitemap.xml\n`)
    },
  }
}

export default defineConfig({ plugins: [react(), pageTags()] })
