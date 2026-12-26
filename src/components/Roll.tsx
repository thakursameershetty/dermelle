import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { cx } from './ui'

function Digit({ char, dir, late }: { char: string; dir: number; late: boolean }) {
  const [s, setS] = useState<{ now: string; old: string | null; dir: number }>({ now: char, old: late ? '' : null, dir })
  if (char !== s.now) setS({ now: char, old: s.now, dir })
  return (
    <span className="digit" style={{ '--dir': s.dir } as CSSProperties}>
      <span key={`in-${s.now}`} className={cx(s.old !== null && 'digit-in')}>{s.now}</span>
      {s.old && <span key={`out-${s.old}-${s.now}`} className="digit-out">{s.old}</span>}
    </span>
  )
}

/** A number whose digits roll up when it grows and down when it shrinks. Only the digits that change move. */
export function Roll({ value, format = String }: { value: number; format?: (n: number) => string }) {
  const [s, setS] = useState({ value, dir: 1 })
  if (value !== s.value) setS({ value, dir: value > s.value ? 1 : -1 })
  const ready = useRef(false)
  useEffect(() => { ready.current = true }, [])
  const text = format(value)
  const sign = text.match(/^\D*/)![0], digits = [...text.slice(sign.length)]
  return (
    <span className="roll">
      <span className="sr">{text}</span>
      <span aria-hidden>{sign}{digits.map((c, i) => <Digit key={digits.length - i} char={c} dir={s.dir} late={ready.current} />)}</span>
    </span>
  )
}
