import { useEffect, useRef, type CSSProperties } from 'react'
import { sale } from '../data/sale'
import { calm } from '../lib/motion'
import { Logo } from './Logo'

// Fixed numbers rather than random ones, so the flakes are spread evenly and never jump when the page redraws.
const spread = (i: number, step: number) => (i * step) % 1

/** Tiny snowflakes drifting down inside a label. The parent needs the class "snowy". Shows only during a sale. */
export const Snow = ({ n = 4, size = 5.5 }: { n?: number; size?: number }) => sale && (
  <span className="snow" aria-hidden>{Array.from({ length: n }, (_, i) => (
    <i key={i} style={{ '--x': `${4 + spread(i + 1, 0.618) * 92}%`, '--s': `${size * (0.6 + spread(i, 0.37) * 0.8)}px`, '--t': `${3.4 + spread(i, 0.71) * 2.6}s`, '--w': `${-spread(i, 0.47) * 6}s`, '--d': `${i % 2 ? 5 : -5}px`, '--r': `${i % 2 ? 200 : -160}deg` } as CSSProperties} />
  ))}</span>
)

interface Flake { x: number; y: number; r: number; v: number; p: number; star: boolean }
interface Puff { x: number; y: number; r: number; vx: number; vy: number; a: number; turn: number; spin: number }
const COL = 2 // width in pixels of one column of snow

/** One six-armed snowflake, drawn once and then stamped at any size and angle. */
function drawStar() {
  const c = document.createElement('canvas'); c.width = c.height = 64
  const x = c.getContext('2d')!
  x.translate(32, 32); x.strokeStyle = '#fff'; x.lineWidth = 5; x.lineCap = 'round'
  for (let i = 0; i < 6; i++) {
    x.beginPath(); x.moveTo(0, 0); x.lineTo(0, -28); x.moveTo(-8, -24); x.lineTo(0, -15); x.lineTo(8, -24); x.stroke()
    x.rotate(Math.PI / 3)
  }
  return c
}

const UP = 26, SIDE = 12 // room for snow above and beside a button

/**
 * Snow resting on top of a button. It follows the button's rounded shape and stays there. Passing over it only shakes a few flakes loose.
 * On a light button the flakes land on top. On a dark one ("inside") they drift down behind the words.
 */
export function SnowTop({ inside = false }: { inside?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const cv = canvas.current, el = cv?.parentElement
    if (!cv || !el) return
    const ctx = cv.getContext('2d')!, still = calm(), star = drawStar()
    let w = 0, bh = 0, top: number[] = [], max: number[] = [], lip: number[] = [], h: number[] = [], flakes: Flake[] = [], puffs: Puff[] = []
    let frame = 0, last = 0, seen = false, px = 0, py = 0

    const lanes = () => (inside ? Math.round(w / 38) : Math.round(w / 24))
    // Each flake keeps to its own lane, so they never bunch up. Dark buttons leave the middle clear for the words.
    const fresh = (i: number, start = false): Flake => {
      const n = lanes(); let at = (i + 0.2 + Math.random() * 0.6) / n
      if (inside) at = at < 0.5 ? at * 0.7 : 1 - (1 - at) * 0.7
      const span = inside ? bh : UP
      return { x: SIDE + at * w, y: (inside ? UP : 0) + (start ? spread(i + 1, 0.618) * span : -6 - Math.random() * 10), r: 3 + Math.random() * 2.4, v: inside ? 7 + Math.random() * 6 : 9 + Math.random() * 7, p: Math.random() * 6, star: true }
    }
    const build = () => {
      w = el.offsetWidth; bh = el.offsetHeight
      if (!w) return
      const W = w + SIDE * 2, H = bh + UP, dpr = Math.min(3, devicePixelRatio || 1), r = bh / 2, seed = w * 0.37
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = `${W}px`; cv.style.height = `${H}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const n = w + 1, deep = Math.min(8, bh * 0.16)
      top = Array.from({ length: n }, (_, x) => { const d = x < r ? r - x : x > w - r ? x - (w - r) : 0; return UP + r - Math.sqrt(Math.max(0, r * r - d * d)) })
      const hold = (x: number) => { const t = Math.min(1, Math.max(0, (Math.min(x, w - x) - r * 0.28) / (r * 0.95))); return t * t * (3 - 2 * t) }
      max = top.map((_, x) => deep * hold(x) * (0.72 + 0.2 * Math.sin((x + seed) / 21) + 0.13 * Math.sin((x + seed) / 9.5 + 1)))
      lip = top.map((_, x) => hold(x) * (2.2 + 1.1 * Math.sin((x + seed) / 17 + 2) + 0.5 * Math.sin((x + seed) / 8.3)))
      h = max.map(m => m * (still ? 1 : 0.8)); puffs = []
      flakes = still ? [] : Array.from({ length: lanes() }, (_, i) => fresh(i, true))
      draw()
    }
    const draw = () => {
      const W = w + SIDE * 2, H = bh + UP
      ctx.clearRect(0, 0, W, H)
      const stamp = (x: number, y: number, r: number, turn: number) => { ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.drawImage(star, -r, -r, r * 2, r * 2); ctx.restore() }
      for (const f of flakes) {
        const from = inside ? UP + 4 : 0, to = inside ? H - 3 : H
        ctx.globalAlpha = 0.95 * Math.min(1, Math.max(0, (f.y - from) / 9)) * (inside ? Math.min(1, Math.max(0, (to - f.y) / 12)) : 1)
        stamp(f.x, f.y, f.r, f.p * 0.45)
      }
      ctx.globalAlpha = 1
      const g = ctx.createLinearGradient(0, UP - 7, 0, UP + 6)
      // On a white panel the snow needs a cooler tint, or its top edge would vanish into the background.
      if (inside) { g.addColorStop(0, '#d3e2eb'); g.addColorStop(0.5, '#edf4f7'); g.addColorStop(1, '#fff') }
      else { g.addColorStop(0, '#fff'); g.addColorStop(0.55, '#f8fbfc'); g.addColorStop(1, '#cfdfe8') }
      ctx.beginPath()
      let open = false
      const edge: [number, number][] = []
      for (let x = 0; x <= w; x++) {
        if (max[x] < 0.05) continue
        const y = top[x] - (h[Math.max(0, x - 1)] + h[x] * 2 + h[Math.min(w, x + 1)]) / 4
        if (open) ctx.lineTo(SIDE + x, y); else { ctx.moveTo(SIDE + x, y); open = true }
        edge.push([SIDE + x, top[x] + lip[x] * Math.min(1, h[x] / (max[x] * 0.5 + 0.01))])
      }
      for (const [x, y] of edge.reverse()) ctx.lineTo(x, y)
      ctx.closePath()
      ctx.save(); ctx.shadowColor = 'rgb(22 52 74 / .3)'; ctx.shadowBlur = 2.5; ctx.shadowOffsetY = 1; ctx.fillStyle = g; ctx.fill(); ctx.restore()
      for (const p of puffs) { ctx.globalAlpha = Math.min(1, Math.max(0, p.a * 1.4)); stamp(p.x, p.y, p.r, p.turn) }
      ctx.globalAlpha = 1
    }
    const step = (now: number) => {
      frame = requestAnimationFrame(step)
      const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now
      flakes.forEach((f, i) => {
        f.p += dt; f.y += f.v * dt; f.x += Math.sin(f.p * 1.2) * 4 * dt
        const c = Math.round(f.x - SIDE)
        if (inside ? f.y > bh + UP : f.y > (top[c] ?? bh + UP) - (h[c] ?? 0) - 1) {
          if (!inside) for (let k = -7; k <= 7; k++) if (h[c + k] !== undefined) h[c + k] = Math.min(max[c + k], h[c + k] + 1.2 * (1 - Math.abs(k) / 8))
          flakes[i] = fresh(i); if (inside) flakes[i].y = UP
        }
      })
      puffs = puffs.filter(p => { p.vy = Math.min(80, p.vy + 130 * dt); p.vx *= 1 - 1.2 * dt; p.turn += p.spin * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a -= dt * 0.8; return p.a > 0 })
      for (let x = 0; x < h.length; x++) if (h[x] < max[x]) h[x] += max[x] * dt * 0.25
      draw()
    }
    const run = () => { cancelAnimationFrame(frame); if (seen && !still && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(step) } }
    const brush = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, dx = Math.max(-14, Math.min(14, x - px)); px = x
      const dy = Math.max(-14, Math.min(14, y - py)); py = y
      if (y > UP + 26) return
      for (let c = Math.max(0, Math.round(x - SIDE - 15)); c <= Math.min(w, Math.round(x - SIDE + 15)); c++) {
        if (max[c] < 0.6) continue
        // It dips a little under the pointer, but never goes below three quarters.
        h[c] += (max[c] * 0.75 - h[c]) * 0.25 * (1 - Math.abs(c + SIDE - x) / 20)
        if (puffs.length < 16 && Math.random() < 0.016 * Math.min(6, Math.hypot(dx, dy))) puffs.push({ x: c + SIDE, y: top[c] - h[c] - 2, r: 2.8 + Math.random() * 2.6, turn: Math.random() * 6, spin: (Math.random() - 0.5) * 6, vx: dx * 4 + (Math.random() - 0.5) * 36, vy: Math.min(0, dy * 2) - 18 - Math.random() * 30, a: 1 })
      }
    }
    const size = new ResizeObserver(build); size.observe(el)
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run() }); view.observe(el)
    if (!still) { el.addEventListener('pointermove', brush, { passive: true }); document.addEventListener('visibilitychange', run) }
    return () => { cancelAnimationFrame(frame); size.disconnect(); view.disconnect(); el.removeEventListener('pointermove', brush); document.removeEventListener('visibilitychange', run) }
  }, [inside])
  return sale && <canvas ref={canvas} className="snow-top" aria-hidden />
}

/** The big footer wordmark. During a sale snow settles on the letters, and a pointer or finger brushes it off. */
export function SnowyLogo() {
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = box.current, cv = canvas.current, svg = el?.querySelector('svg'), footer = el?.closest('footer')
    if (!sale || !el || !cv || !svg || !footer) return
    const ctx = cv.getContext('2d')!
    const still = calm(), star = drawStar()
    let W = 0, H = 0, L = 0, up = 0, deep = 0, top: number[] = [], max: number[] = [], h: number[] = [], flakes: Flake[] = [], puffs: Puff[] = []
    let frame = 0, last = 0, seen = false, dead = false, turn = 0

    const fresh = (anywhere = false): Flake => ({ x: Math.random() * W, y: anywhere ? Math.random() * H * 0.6 : -6, r: 1 + Math.random() * (L > 700 ? 2 : 1.3), v: 22 + Math.random() * 26, p: Math.random() * 6, star: Math.random() < 0.45 })

    // Draw the wordmark off screen once and note where each column of the letters begins.
    const build = async () => {
      const mine = ++turn, r = svg.getBoundingClientRect(), all = footer.getBoundingClientRect()
      if (!r.width) return
      const copy = svg.cloneNode(true) as SVGElement
      copy.setAttribute('width', String(r.width)); copy.setAttribute('height', String(r.height)); copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); copy.setAttribute('color', '#000')
      const pic = new Image()
      pic.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(copy.outerHTML)}`
      try { await pic.decode() } catch { return }
      if (dead || mine !== turn) return
      // The snow gets the full width of the footer and falls right to its bottom edge, so nothing is cut off around the letters.
      const left = r.left - all.left
      L = Math.round(r.width); W = Math.round(all.width); up = L > 700 ? 190 : 110; H = Math.round(all.bottom - r.top) + up; deep = Math.max(5, L * 0.0125)
      const dpr = Math.min(2, devicePixelRatio || 1)
      cv.width = W * dpr; cv.height = H * dpr; cv.style.width = `${W}px`; cv.style.height = `${H}px`; cv.style.left = `${-left}px`; cv.style.top = `${-up}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const off = document.createElement('canvas'); off.width = L; off.height = Math.round(r.height)
      const o = off.getContext('2d', { willReadFrequently: true })!; o.drawImage(pic, 0, 0, L, off.height)
      const px = o.getImageData(0, 0, L, off.height).data, n = Math.floor(W / COL)
      top = Array.from({ length: n }, (_, c) => { const x = Math.round(c * COL - left); if (x < 0 || x >= L) return -1; for (let y = 0; y < off.height; y++) if (px[(y * L + x) * 4 + 3] > 120) return y + up; return -1 })
      // Less snow holds on steep curves and near the edge of a letter.
      max = top.map((t, c) => {
        if (t < 0) return 0
        let edge = 0
        while (edge < 8 && top[c - edge - 1] >= 0 && top[c + edge + 1] >= 0 && Math.abs(top[c - edge - 1] - t) < 14 && Math.abs(top[c + edge + 1] - t) < 14) edge++
        const a = top[Math.max(0, c - 3)], b = top[Math.min(n - 1, c + 3)], slope = a < 0 || b < 0 ? 1 : Math.abs(b - a) / (6 * COL)
        return deep * Math.min(1, (edge + 1) / 7) * Math.max(0.12, 1 - slope * 0.7) * (0.8 + 0.2 * Math.sin(c / 9) + 0.12 * Math.sin(c / 3.7))
      })
      h = max.map(m => m * (still ? 0.9 : 0.7)); puffs = []
      flakes = still ? [] : Array.from({ length: L > 700 ? 64 : 28 }, () => fresh(true))
      draw()
    }

    const draw = () => {
      ctx.clearRect(0, 0, W, H)
      ctx.fillStyle = '#fff'
      for (let c = 0; c < top.length; c++) {
        if (top[c] < 0) continue
        const from = c
        while (c + 1 < top.length && top[c + 1] >= 0 && Math.abs(top[c + 1] - top[c]) < 14) c++
        if (c - from < 2) continue
        ctx.beginPath(); ctx.moveTo(from * COL, top[from] + 1)
        for (let k = from; k <= c; k++) {
          const s = (h[Math.max(from, k - 2)] + h[Math.max(from, k - 1)] + h[k] + h[Math.min(c, k + 1)] + h[Math.min(c, k + 2)]) / 5
          ctx.lineTo(k * COL, top[k] - s)
        }
        for (let k = c; k >= from; k--) ctx.lineTo(k * COL, top[k] + Math.min(3, h[k] * 0.35))
        ctx.closePath(); ctx.fill()
      }
      const stamp = (x: number, y: number, r: number, turn: number) => { ctx.save(); ctx.translate(x, y); ctx.rotate(turn); ctx.drawImage(star, -r, -r, r * 2, r * 2); ctx.restore() }
      for (const f of flakes) {
        ctx.globalAlpha = 0.88 * Math.min(1, Math.max(0, (f.y - 4) / 60), Math.max(0, (H - f.y) / 24)) // fade in, rather than being cut off at the top
        if (f.star) stamp(f.x, f.y, f.r * 1.5 + 2.4, f.p * 0.5)
        else { ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 7); ctx.fill() }
      }
      for (const p of puffs) { ctx.globalAlpha = Math.min(1, Math.max(0, p.a * 1.4)); stamp(p.x, p.y, p.r, p.turn) }
      ctx.globalAlpha = 1
    }

    const land = (x: number, amount: number) => {
      const c = Math.round(x / COL)
      for (let k = -4; k <= 4; k++) if (top[c + k] >= 0) h[c + k] = Math.min(max[c + k], h[c + k] + amount * (1 - Math.abs(k) / 5))
    }
    const step = (now: number) => {
      frame = requestAnimationFrame(step)
      const dt = Math.min(0.05, (now - last) / 1000 || 0); last = now
      flakes.forEach((f, i) => {
        f.p += dt; f.y += f.v * dt; f.x += Math.sin(f.p * 1.4) * 9 * dt
        const c = Math.round(f.x / COL)
        if (top[c] >= 0 && f.y >= top[c] - h[c]) { land(f.x, f.r * 0.5); flakes[i] = fresh() } else if (f.y > H + 6) flakes[i] = fresh()
      })
      puffs = puffs.filter(p => { p.vy = Math.min(120, p.vy + 190 * dt); p.vx *= 1 - 0.9 * dt; p.turn += p.spin * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.a -= dt * 0.42; return p.a > 0 && p.y < H + 6 })
      for (let c = 0; c < h.length; c++) if (h[c] < max[c]) h[c] += max[c] * dt * 0.018
      draw()
    }
    const run = () => { cancelAnimationFrame(frame); if (seen && !still && !document.hidden) { last = performance.now(); frame = requestAnimationFrame(step) } }

    let px = 0, py = 0
    const brush = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top
      const dx = Math.max(-30, Math.min(30, x - px)), dy = Math.max(-30, Math.min(30, y - py)); px = x; py = y
      const reach = L > 700 ? 34 : 24
      if (x < -reach || x > W + reach || y < 0 || y > H) return
      for (let c = Math.max(0, Math.floor((x - reach) / COL)); c <= Math.min(top.length - 1, Math.ceil((x + reach) / COL)); c++) {
        if (top[c] < 0 || h[c] < 0.4 || Math.abs(top[c] - h[c] - y) > reach) continue
        const take = h[c] * (1 - Math.abs(c * COL - x) / (reach + 6)) * 0.8
        h[c] -= take
        if (puffs.length < 160 && Math.random() < take * 0.17) puffs.push({ x: c * COL, y: top[c] - h[c] - 1, r: (L > 700 ? 4 : 3) + Math.random() * (L > 700 ? 5 : 3), turn: Math.random() * 6, spin: (Math.random() - 0.5) * 7, vx: dx * 5 + (Math.random() - 0.5) * 70, vy: Math.min(0, dy * 3) - 30 - Math.random() * 80, a: 1 })
      }
      for (const f of flakes) if (Math.hypot(f.x - x, f.y - y) < reach) { f.x += dx * 0.5; f.y += dy * 0.3 }
    }

    const size = new ResizeObserver(() => { if (Math.abs(svg.getBoundingClientRect().width - L) > 1 || Math.abs(footer.offsetWidth - W) > 1) build() })
    size.observe(footer)
    const view = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run() }, { rootMargin: '60px' })
    view.observe(footer)
    if (!still) { addEventListener('pointermove', brush, { passive: true }); addEventListener('pointerdown', brush, { passive: true }); document.addEventListener('visibilitychange', run) }
    return () => { dead = true; cancelAnimationFrame(frame); size.disconnect(); view.disconnect(); removeEventListener('pointermove', brush); removeEventListener('pointerdown', brush); document.removeEventListener('visibilitychange', run) }
  }, [])
  return <div ref={box} className="snow-logo"><Logo className="wordmark" />{sale && <canvas ref={canvas} aria-hidden />}</div>
}
