import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import gsap from 'gsap'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'

export const EASE = 'power2.inOut'
const inOut = gsap.parseEase(EASE)
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches

let lenis: Lenis | null = null

/** Light wheel smoothing for the whole site: it takes the steps out of a mouse wheel without gliding on. Raise lerp for less. Touch keeps the phone's own scrolling, which is already smooth. */
export function useSmoothScroll() {
  const { key } = useLocation()
  useEffect(() => {
    if (calm()) return
    const l = new Lenis({ autoRaf: false, lerp: 0.24, wheelMultiplier: 1 })
    const tick = (t: number) => l.raf(t * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)
    lenis = l
    return () => { gsap.ticker.remove(tick); l.destroy(); lenis = null }
  }, [])
  // A new page must not inherit the last page's momentum.
  useEffect(() => { lenis?.resize(); lenis?.scrollTo(window.scrollY, { immediate: true, force: true }) }, [key])
}

/** Lenis already keeps clear of the navbar (scroll-padding-top), so this only tucks the empty top of a section under it. */
export function glideTo(el: Element | null) {
  if (!el) return
  if (lenis) lenis.scrollTo(el as HTMLElement, { offset: 40, duration: 0.8, easing: inOut, force: true })
  else el.scrollIntoView()
}
export const toTop = () => (lenis ? lenis.scrollTo(0, { duration: 0.6, easing: inOut }) : window.scrollTo(0, 0))
export const pauseScroll = () => lenis?.stop()
export const resumeScroll = () => lenis?.start()
export { gsap }
