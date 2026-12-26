import type { Scene } from '../components/StepArt'
import { sale } from './sale'
// Sample catalogue. Names and the claims printed on packs match the pack photos;
// prices, ratings and full formulas are placeholders written for this concept.
export type StepId = 'cleanse' | 'treat' | 'moisturise' | 'protect'
export type ConcernId = 'dryness' | 'sensitivity' | 'redness' | 'flaking' | 'barrier'
export type SkinType = 'Dry' | 'Sensitive'

export const steps: Record<StepId, { n: number; name: string; plural: string; does: string; when: string; life: string }> = {
  cleanse: { n: 1, name: 'Cleanse', plural: 'Cleansers', does: 'Washes without stripping', when: 'Morning and night', life: '/img/life-cleanser.webp' },
  treat: { n: 2, name: 'Treat', plural: 'Serums', does: 'Targets your main concern', when: 'Morning and night', life: '/img/life-serum.webp' },
  moisturise: { n: 3, name: 'Moisturise', plural: 'Moisturisers', does: 'Seals in water', when: 'Morning and night', life: '/img/life-cream.webp' },
  protect: { n: 4, name: 'Protect', plural: 'Sunscreens', does: 'Shields skin from the sun', when: 'Morning only', life: '/img/life-spf40.webp' },
}
export const stepIds = Object.keys(steps) as StepId[]

export interface Size { label: string; price: number }
export interface Active { pct: string; name: string; does: string }
export interface Product {
  id: string; name: string; step: StepId; img: string; sizes: Size[]; defaultSize: number
  rating: number; reviews: number; concerns: ConcernId[]; skin: SkinType[]
  short: string; line: string; description: string; benefits: string[]
  card: [string, string][]; actives: Active[]; formula: [string, string, number][]
  use: [string, string, Scene][]; gallery: { src: string; alt: string }[]; texture: string
}

const range = { src: '/img/story-m.webp', alt: 'The Dermelle range on stone' }
const photo = (img: string, name: string) => ({ src: `/img/p-${img}.webp`, alt: `${name} pack` })
const life = (img: string, name: string) => ({ src: `/img/life-${img}.webp`, alt: `Someone holding ${name}` })
const ing = (img: string, alt: string) => ({ src: `/img/ing-${img}.webp`, alt })
const washSteps: [string, string, Scene][] = [
  ['Wet your face', 'Use lukewarm water. Hot water dries skin out.', 'splash'],
  ['Massage gently', 'Work a small amount over your face for 30 seconds.', 'massage'],
  ['Rinse and pat', 'Leave skin slightly damp, then go to your next step.', 'towel'],
]
const sunSteps: [string, string, Scene][] = [
  ['Finish with it', 'Use it as the last step of your morning routine.', 'last'],
  ['Use enough', 'Two finger lengths covers your face and neck.', 'fingers'],
  ['Top it up', 'Reapply every two hours when you are outdoors.', 'again'],
]
const creamSteps: [string, string, Scene][] = [
  ['Start damp', 'Apply over your serum while skin is still slightly damp.', 'damp'],
  ['Warm it up', 'Rub a small amount between your fingertips.', 'warm'],
  ['Press it in', 'Press onto face and neck. In the morning, finish with SPF.', 'press'],
]

export const products: Product[] = [
  {
    id: 'cloud-oat-gentle-cleanser', name: 'Cloud Oat Gentle Cleanser', step: 'cleanse', img: 'cleanser',
    sizes: [{ label: '50 ml', price: 950 }, { label: '150 ml', price: 2400 }], defaultSize: 1,
    rating: 4.8, reviews: 214, concerns: ['dryness', 'sensitivity'], skin: ['Dry', 'Sensitive'],
    short: '1% oat, soothes dry skin', line: 'Colloidal oatmeal and glycerin, 150 ml',
    description: 'A soft, low-foam wash for skin that feels tight after cleansing. It lifts off the day and leaves your skin’s own oils alone.',
    benefits: ['Washes without that tight feeling', 'Stays close to your skin’s own pH', 'Fragrance-free'],
    card: [['1%', 'Colloidal oatmeal'], ['5%', 'Glycerin']],
    actives: [{ pct: '5%', name: 'Glycerin', does: 'Holds water in skin while you wash.' }, { pct: '1%', name: 'Colloidal oatmeal', does: 'Calms itching and dryness.' }, { pct: '0.5%', name: 'Panthenol', does: 'Soothes skin that reacts easily.' }],
    formula: [['Coco-glucoside', 'Cleans gently', 7], ['Glycerin', 'Holds water in skin', 5], ['Coco-betaine', 'Softens the foam', 4], ['Colloidal oatmeal', 'Calms', 1], ['Phenoxyethanol', 'Keeps it fresh', 0.8], ['Xanthan gum', 'Gives the texture', 0.6], ['Panthenol', 'Soothes', 0.5], ['Citric acid', 'Balances the pH', 0.2]],
    use: washSteps, gallery: [photo('cleanser', 'Cloud Oat Gentle Cleanser'), life('cleanser', 'Cloud Oat Gentle Cleanser'), ing('oat', 'Colloidal oatmeal'), range], texture: 'Soft, milky and low-foam',
  },
  {
    id: 'ph-balance-micellar-gel', name: 'pH-Balance Micellar Gel', step: 'cleanse', img: 'micellar',
    sizes: [{ label: '150 ml', price: 1600 }, { label: '300 ml', price: 2700 }], defaultSize: 0,
    rating: 4.7, reviews: 194, concerns: ['sensitivity', 'redness'], skin: ['Sensitive'],
    short: 'No-rinse cleanse for sensitive skin', line: 'Panthenol B5 and allantoin, 150 ml',
    description: 'A no-rinse gel for days when even water feels like too much. It picks up sunscreen and light make-up without rubbing.',
    benefits: ['No rinsing and no rubbing', 'Calms as it cleans', 'Good for travel and tired evenings'],
    card: [['2%', 'Panthenol'], ['0.5%', 'Allantoin']],
    actives: [{ pct: '2%', name: 'Panthenol', does: 'Soothes irritation while skin recovers.' }, { pct: '0.5%', name: 'Allantoin', does: 'Softens rough, reactive skin.' }, { pct: '3%', name: 'Glycerin', does: 'Keeps skin from feeling dry.' }],
    formula: [['Glycerin', 'Holds water in skin', 3], ['Poloxamer 184', 'Lifts off dirt', 2.5], ['Panthenol', 'Soothes', 2], ['Phenoxyethanol', 'Keeps it fresh', 0.8], ['Allantoin', 'Softens', 0.5], ['Carbomer', 'Gives the gel texture', 0.4], ['Sodium hydroxide', 'Balances the pH', 0.1]],
    use: [['Soak a pad', 'Use a soft cotton pad or clean hands.', 'pad'], ['Hold, then sweep', 'Press for five seconds before you wipe.', 'sweep'], ['Leave it on', 'No rinse needed. Go straight to your serum.', 'leave']],
    gallery: [photo('micellar', 'pH-Balance Micellar Gel'), ing('panthenol', 'Clear gel texture'), range], texture: 'Clear, light gel',
  },
  {
    id: 'hydro-calm-barrier-serum', name: 'Hydro-Calm Barrier Serum', step: 'treat', img: 'serum',
    sizes: [{ label: '15 ml', price: 1650 }, { label: '30 ml', price: 2900 }, { label: '50 ml', price: 4400 }], defaultSize: 1,
    rating: 4.8, reviews: 186, concerns: ['dryness', 'redness', 'barrier'], skin: ['Dry', 'Sensitive'],
    short: '5% panthenol, calms redness', line: '5% panthenol and ectoin, 30 ml',
    description: 'A light daily serum for skin that turns red, stings or feels tight. It calms first, then helps your barrier hold on to water.',
    benefits: ['Calms visible redness', 'Supports a weak skin barrier', 'Sinks in quickly under cream or sunscreen'],
    card: [['5%', 'Panthenol'], ['1%', 'Ectoin']],
    actives: [{ pct: '5%', name: 'Panthenol', does: 'Vitamin B5. Soothes irritation while skin recovers.' }, { pct: '1%', name: 'Ectoin', does: 'Helps shield skin from dry air and pollution.' }, { pct: '0.5%', name: 'Hyaluronic acid', does: 'Draws in water, so skin feels less tight.' }],
    formula: [['Panthenol', 'Soothes', 5], ['Glycerin', 'Holds water in skin', 3], ['Ectoin', 'Protects', 1], ['Phenoxyethanol', 'Keeps the serum fresh', 0.8], ['Sodium hyaluronate', 'Hydrates', 0.5], ['Carbomer', 'Gives the gel texture', 0.4], ['Ethylhexylglycerin', 'Supports the preservative', 0.2], ['Disodium EDTA', 'Keeps the formula stable', 0.1], ['Sodium hydroxide', 'Balances the pH', 0.1]],
    use: [['Cleanse', 'Wash with a gentle cleanser and pat your face until just damp.', 'splash'], ['Press in three drops', 'Warm them between your fingertips, then press onto face and neck.', 'drops'], ['Seal it in', 'Wait a minute, then follow with cream. In the morning, finish with SPF.', 'seal']],
    gallery: [photo('serum', 'Hydro-Calm Barrier Serum'), { src: '/img/hero-tall.webp', alt: 'A woman holding the serum beside her cheek' }, life('serum', 'Hydro-Calm Barrier Serum'), ing('panthenol', 'Clear gel texture'), range], texture: 'Light gel, slightly cushiony',
  },
  {
    id: 'cica-relief-soothing-drops', name: 'Cica Relief Soothing Drops', step: 'treat', img: 'cica',
    sizes: [{ label: '30 ml', price: 2100 }, { label: '50 ml', price: 3200 }], defaultSize: 0,
    rating: 4.9, reviews: 268, concerns: ['sensitivity', 'redness'], skin: ['Sensitive'],
    short: 'Calms redness and irritation', line: 'Centella and madecassoside, 30 ml',
    description: 'Thin, watery drops for sudden redness. Centella settles skin that has reacted to weather, shaving or a new product.',
    benefits: ['Settles sudden redness', 'Sinks in within seconds', 'Easy to layer under anything'],
    card: [['5%', 'Centella'], ['0.2%', 'Madecassoside']],
    actives: [{ pct: '5%', name: 'Centella', does: 'Settles redness and irritation.' }, { pct: '0.2%', name: 'Madecassoside', does: 'The part of centella that calms most.' }, { pct: '2%', name: 'Glycerin', does: 'Keeps skin comfortable, not sticky.' }],
    formula: [['Centella asiatica extract', 'Calms', 5], ['Glycerin', 'Holds water in skin', 2], ['Propanediol', 'Helps it spread', 2], ['Phenoxyethanol', 'Keeps it fresh', 0.8], ['Madecassoside', 'Calms', 0.2], ['Xanthan gum', 'Gives the texture', 0.2], ['Citric acid', 'Balances the pH', 0.1]],
    use: [['Cleanse', 'Start with clean, slightly damp skin.', 'splash'], ['Use two or three drops', 'Press over red areas first, then the rest of your face.', 'calm'], ['Follow with cream', 'Lock it in with a moisturiser.', 'cream']],
    gallery: [photo('cica', 'Cica Relief Soothing Drops'), ing('centella', 'Fresh centella leaves'), range], texture: 'Thin and watery, sinks in fast',
  },
  {
    id: 'triple-ceramide-barrier-cream', name: 'Triple Ceramide Barrier Cream', step: 'moisturise', img: 'cream',
    sizes: [{ label: '15 ml', price: 990 }, { label: '50 ml', price: 2600 }], defaultSize: 1,
    rating: 4.9, reviews: 171, concerns: ['dryness', 'flaking', 'barrier'], skin: ['Dry', 'Sensitive'],
    short: 'Three ceramides, eases flaking', line: 'Ceramides NP, AP and EOP, 50 ml',
    description: 'A rich cream for deep dryness and flaking. Three ceramides top up the fats your skin already makes, so moisture stays in.',
    benefits: ['Eases tightness and flaking', 'Helps stop moisture escaping', 'Rich, but never greasy'],
    card: [['3%', 'Ceramides'], ['5%', 'Squalane']],
    actives: [{ pct: '3%', name: 'Ceramides NP, AP and EOP', does: 'Fats your skin already makes. They help stop moisture escaping.' }, { pct: '5%', name: 'Squalane', does: 'A light, plant-derived oil that softens.' }, { pct: '4%', name: 'Glycerin', does: 'Holds water in the upper layers of skin.' }],
    formula: [['Squalane', 'Softens', 5], ['Glycerin', 'Holds water in skin', 4], ['Cetearyl alcohol', 'Makes it creamy', 4], ['Shea butter', 'Nourishes', 3], ['Ceramides NP, AP, EOP', 'Repair', 3], ['Glyceryl stearate', 'Blends oil and water', 2], ['Phenoxyethanol', 'Keeps it fresh', 0.8], ['Cholesterol', 'Supports ceramides', 0.5]],
    use: creamSteps, gallery: [photo('cream', 'Triple Ceramide Barrier Cream'), life('cream', 'Triple Ceramide Barrier Cream'), ing('ceramides', 'Swirl of cream'), range], texture: 'Rich cream that melts in',
  },
  {
    id: 'featherlight-lipid-lotion', name: 'Featherlight Lipid Lotion', step: 'moisturise', img: 'lotion',
    sizes: [{ label: '50 ml', price: 1900 }, { label: '100 ml', price: 3200 }], defaultSize: 0,
    rating: 4.7, reviews: 176, concerns: ['dryness'], skin: ['Dry', 'Sensitive'],
    short: 'Light daily hydration', line: '2% niacinamide and shea esters, 50 ml',
    description: 'A light lotion for warm days and layering. It gives dry skin what it needs without sitting on top.',
    benefits: ['Light enough for hot weather', 'Evens out rough patches', 'Layers well under sunscreen'],
    card: [['2%', 'Niacinamide'], ['3%', 'Shea esters']],
    actives: [{ pct: '2%', name: 'Niacinamide', does: 'Vitamin B3. Supports the barrier and evens tone.' }, { pct: '3%', name: 'Shea esters', does: 'Softens like shea butter, but lighter.' }, { pct: '3%', name: 'Glycerin', does: 'Holds water in skin.' }],
    formula: [['Shea esters', 'Soften', 3], ['Glycerin', 'Holds water in skin', 3], ['Caprylic/capric triglyceride', 'Helps it spread', 3], ['Niacinamide', 'Evens and supports', 2], ['Glyceryl stearate', 'Blends oil and water', 1.5], ['Phenoxyethanol', 'Keeps it fresh', 0.8], ['Carbomer', 'Gives the texture', 0.3]],
    use: creamSteps, gallery: [photo('lotion', 'Featherlight Lipid Lotion'), ing('ceramides', 'Swirl of lotion'), range], texture: 'Light lotion, no residue',
  },
  {
    id: 'invisible-mineral-shield-spf-50', name: 'Invisible Mineral Shield SPF 50', step: 'protect', img: 'spf50',
    sizes: [{ label: '50 ml', price: 2300 }], defaultSize: 0,
    rating: 4.8, reviews: 312, concerns: ['sensitivity'], skin: ['Dry', 'Sensitive'],
    short: 'Mineral SPF with no white cast', line: 'Non-nano zinc, 50 ml',
    description: 'Mineral sun protection with no white cast. Zinc oxide sits on the skin instead of sinking in, so it suits skin that reacts to other sunscreens.',
    benefits: ['Protects from UVA and UVB', 'No white cast', 'Fragrance-free'],
    card: [['20%', 'Zinc oxide'], ['SPF 50', 'UVA / UVB']],
    actives: [{ pct: '20%', name: 'Zinc oxide', does: 'Non-nano mineral filter that reflects UVA and UVB.' }, { pct: '4%', name: 'Squalane', does: 'Keeps the finish comfortable, not chalky.' }, { pct: '1%', name: 'Vitamin E', does: 'Helps defend skin from daily stress.' }],
    formula: [['Zinc oxide', 'Protects', 20], ['Caprylic/capric triglyceride', 'Helps it spread', 10], ['Squalane', 'Softens', 4], ['Glycerin', 'Holds water in skin', 3], ['Polyglyceryl-3 diisostearate', 'Blends oil and water', 3], ['Tocopherol', 'Vitamin E', 1], ['Phenoxyethanol', 'Keeps it fresh', 0.8]],
    use: sunSteps, gallery: [photo('spf50', 'Invisible Mineral Shield SPF 50'), ing('zinc', 'Zinc oxide powder'), range], texture: 'Smooth cream, matte finish',
  },
  {
    id: 'dewy-barrier-fluid-spf-40', name: 'Dewy Barrier Fluid SPF 40', step: 'protect', img: 'spf40',
    sizes: [{ label: '50 ml', price: 2200 }], defaultSize: 0,
    rating: 4.7, reviews: 119, concerns: ['dryness'], skin: ['Dry'],
    short: 'Daily SPF with a dewy finish', line: 'Squalane, UVA / UVB, 50 ml',
    description: 'A thin, dewy sunscreen that feels like a moisturiser. Made for dry skin that looks flat or flaky under other sunscreens.',
    benefits: ['Protects from UVA and UVB', 'Leaves a soft, dewy finish', 'Sits well under make-up'],
    card: [['SPF 40', 'UVA / UVB'], ['5%', 'Squalane']],
    actives: [{ pct: 'SPF 40', name: 'Broad spectrum', does: 'Protects from both UVA and UVB.' }, { pct: '5%', name: 'Squalane', does: 'Softens dry skin through the day.' }, { pct: '3%', name: 'Glycerin', does: 'Keeps the finish fresh, not flat.' }],
    formula: [['Zinc oxide', 'Protects', 16], ['Coco-caprylate', 'Helps it spread', 8], ['Squalane', 'Softens', 5], ['Glycerin', 'Holds water in skin', 3], ['Polyglyceryl-3 diisostearate', 'Blends oil and water', 3], ['Phenoxyethanol', 'Keeps it fresh', 0.8], ['Tocopherol', 'Vitamin E', 0.5]],
    use: sunSteps, gallery: [photo('spf40', 'Dewy Barrier Fluid SPF 40'), life('spf40', 'Dewy Barrier Fluid SPF 40'), ing('zinc', 'Mineral filter powder'), range], texture: 'Thin fluid, dewy finish',
  },
]

export const byId = (id: string) => products.find(p => p.id === id)
export const get = (id: string) => byId(id)!
const [A, B, S, D, E, F, G, H] = products.map(p => p.id)
export const ids = { cleanser: A, micellar: B, serum: S, cica: D, cream: E, lotion: F, spf50: G, spf40: H }

export const concerns: { id: ConcernId; name: string; img: string; feels: string; text: string; routine: string[]; cta: string }[] = [
  { id: 'dryness', name: 'Dryness', img: '/img/skin-dryness.webp', feels: 'Tight or rough, often after washing', text: 'Dry skin feels tight or rough, often more so after washing. This is a simple four-step routine for it.', routine: [A, S, E, H], cta: 'Shop all for dryness' },
  { id: 'sensitivity', name: 'Sensitivity', img: '/img/skin-sensitivity.webp', feels: 'Stings or reacts easily', text: 'Sensitive skin stings or reacts easily. This routine keeps things short, soothing and simple.', routine: [A, D, F, G], cta: 'Shop all for sensitivity' },
  { id: 'redness', name: 'Redness', img: '/img/skin-redness.webp', feels: 'Flushed, warm or blotchy', text: 'Red skin can feel warm or blotchy. This routine calms it first, then protects it from the sun.', routine: [B, D, E, G], cta: 'Shop all for redness' },
  { id: 'flaking', name: 'Flaking', img: '/img/skin-flaking.webp', feels: 'Dry patches that peel', text: 'Flaky skin sheds in dry patches. This routine washes gently, then seals water back in.', routine: [A, S, E, G], cta: 'Shop all for flaking' },
  { id: 'barrier', name: 'Weak barrier', img: '/img/skin-barrier.webp', feels: 'Everything seems to irritate it', text: 'If everything stings, your barrier may be weak. This routine helps it hold on to water.', routine: [B, S, E, H], cta: 'Shop all for a weak barrier' },
]
export const concernName = (id: ConcernId) => concerns.find(c => c.id === id)!.name

export const ingredients = [
  { name: 'Colloidal oatmeal', aka: 'Finely milled oat', pct: '1%', img: '/img/ing-oat.webp', short: 'Calms itching', does: 'Calms itching and helps dry skin hold on to water.', product: A },
  { name: 'Panthenol', aka: 'Vitamin B5', pct: '5%', img: '/img/ing-panthenol.webp', short: 'Soothes irritation', does: 'Soothes irritation and supports your skin while it recovers.', product: S },
  { name: 'Ceramides', aka: 'NP, AP and EOP', pct: '3%', img: '/img/ing-ceramides.webp', short: 'Help keep moisture in', does: 'Fats your skin already makes. They help stop moisture escaping.', product: E },
  { name: 'Zinc oxide', aka: 'Non-nano mineral filter', pct: '20%', img: '/img/ing-zinc.webp', short: 'Protects from the sun', does: 'Protects against UVA and UVB, and is gentle on sensitive skin.', product: G },
  { name: 'Centella', aka: 'Also called cica', pct: '5%', img: '/img/ing-centella.webp', short: 'Settles redness', does: 'Settles redness when skin has reacted to something.', product: D },
]

export const bestSellers = [G, D, B, F]
export const routines = [
  { id: 'dry', name: 'Dry skin routine', text: 'For skin that feels tight, rough or flaky', items: [A, S, E, H] },
  { id: 'sensitive', name: 'Sensitive skin routine', text: 'For skin that stings, flushes or reacts', items: [B, D, F, G] },
]

export const inr = (n: number) => '₹' + n.toLocaleString('en-IN')
export const fullPrice = (p: Product, size = p.defaultSize) => p.sizes[size].price
/** What it costs today. `off` lets past orders keep the discount they were bought with. */
export const priceOf = (p: Product, size = p.defaultSize, off = sale?.off ?? 0) => Math.round(fullPrice(p, size) * (1 - off))
