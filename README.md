# Dermelle

Live site: https://dermelle-pi.vercel.app

A concept skincare store. React, TypeScript and Vite.

    npm install
    npm run dev      # local site at http://localhost:5173
    npm run build    # production files in dist/

- Products, prices, formulas and routines: `src/data/products.ts`
- Reviews and FAQs: `src/data/content.ts`
- Colours, spacing and motion: the variables at the top of `src/styles.css`
- The seasonal sale (on or off, percent, last day): `src/data/sale.ts`. Add `?sale=off` or `?sale=on` to any address to preview it.
- Page titles, descriptions and share pictures: `src/data/seo.ts` and `public/share`
- Free delivery limit and routine saving: the constants at the top of `src/store.tsx`

`vercel.json` and `public/_redirects` send every address to the app, so links
such as `/shop?step=treat` work on Vercel and Netlify.

## Before a public launch

- **Font:** Season Sans is only read from the visitor's own computer. Buy the
  web licence and add the files in `src/styles.css`, or keep Instrument Sans.
- **Content:** prices, ratings, reviews and formulas are samples.
- **Checkout:** it is a demo. No payment is taken and no details are collected.
