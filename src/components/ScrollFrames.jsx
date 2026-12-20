import { useEffect, useRef } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

// 3D scroll-frame section (UMBRA pattern): sticky canvas in a long wrapper,
// GSAP ScrollTrigger scrubs Blender-rendered frames. Sprite sheet ships as
// base64 .txt in public/ so it can live in git.
export default function ScrollFrames({ base, cols = 6, count = 60, captions = [], className = '' }) {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)
  const captionRefs = useRef([])
  const barRef = useRef(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const mobile = window.matchMedia('(max-width: 768px)').matches
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const fw = mobile ? 360 : 768
    const fh = mobile ? 576 : 432
    let img = null
    let current = -1
    let progress = 0
    let cancelled = false

    const draw = (index) => {
      if (!img || index === current) return
      current = index
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr
        canvas.height = h * dpr
      }
      const sx = (index % cols) * fw
      const sy = Math.floor(index / cols) * fh
      const scale = Math.max(canvas.width / fw, canvas.height / fh)
      const dw = fw * scale
      const dh = fh * scale
      ctx.fillStyle = '#050505'
      ctx.fillRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(img, sx, sy, fw, fh, (canvas.width - dw) / 2, (canvas.height - dh) / 2, dw, dh)
    }

    const apply = (p) => {
      progress = p
      draw(Math.min(count - 1, Math.floor(p * count)))
      if (barRef.current) barRef.current.style.transform = `scaleX(${p})`
      captions.forEach((c, i) => {
        const el = captionRefs.current[i]
        if (!el) return
        const next = captions[i + 1]?.at ?? 1.01
        const local = (p - c.at) / Math.max(0.01, next - c.at)
        const opacity = reduced ? (i === 0 ? 1 : 0) : Math.max(0, Math.min(1, Math.min(local * 4, (1 - local) * 4 + 0.25)))
        el.style.opacity = String(opacity)
        el.style.transform = `translateY(${(1 - opacity) * 24}px)`
      })
    }

    ;(async () => {
      try {
        const res = await fetch(`${import.meta.env.BASE_URL}${base}/${mobile ? 'mobile' : 'desktop'}.txt`)
        const b64 = (await res.text()).trim()
        const bytes = Uint8Array.from(atob(b64), (ch) => ch.charCodeAt(0))
        const url = URL.createObjectURL(new Blob([bytes], { type: 'image/webp' }))
        const image = new Image()
        image.src = url
        await image.decode()
        if (cancelled) return
        img = image
        current = -1
        apply(progress)
      } catch { /* section stays dark with copy */ }
    })()

    if (reduced) {
      apply(0)
      return () => { cancelled = true }
    }
    const trigger = ScrollTrigger.create({
      trigger: wrap,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.35,
      onUpdate: (self) => apply(self.progress),
    })
    apply(0)
    const onResize = () => { current = -1; apply(progress) }
    window.addEventListener('resize', onResize)
    return () => {
      cancelled = true
      trigger.kill()
      window.removeEventListener('resize', onResize)
    }
  }, [base, cols, count, captions])

  return (
    <section ref={wrapRef} className={`scroll-frames ${className}`} aria-label={captions[0]?.text || 'Collection'}>
      <div className="scroll-frames-sticky">
        <canvas ref={canvasRef} className="scroll-frames-canvas" aria-hidden="true" />
        <div className="scroll-frames-shade" aria-hidden="true" />
        {captions.map((c, i) => (
          <div key={c.kicker} ref={(el) => { captionRefs.current[i] = el }} className="scroll-frames-caption" aria-hidden={i > 0}>
            <small>{c.kicker}</small>
            <strong>{c.text}</strong>
          </div>
        ))}
        <div className="scroll-frames-progress" aria-hidden="true"><span ref={barRef} /></div>
      </div>
    </section>
  )
}
