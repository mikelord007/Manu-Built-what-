'use client'

import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'

const folder = '/half-marathon-2026'
const media = [
  { id: 'strava', alt: 'Me running with my Strava route and time overlaid', caption: 'put my Strava stats on this one', angle: '-rotate-3', tape: true },
  { id: 'lights', alt: 'Vidhana Soudha lit up before dawn', caption: 'caught Vidhana Soudha all lit up', angle: 'rotate-3' },
  { id: 'runners', alt: 'Runners passing Vidhana Soudha under the streetlights', caption: 'snapped this on the run, still dark out', angle: 'rotate-2', tape: true },
  { id: 'clip-0', alt: 'The warm-up on stage', caption: 'caught a bit of the warm-up', angle: '-rotate-3', video: true },
  { id: 'clip-1', alt: 'Runners under green lights', caption: 'got a few seconds from the middle of the pack', angle: 'rotate-3', video: true },
  { id: 'clip-2', alt: 'A panda mascot playing around on the track after the run', caption: 'caught a panda mascot goofing around on the track after the run', angle: '-rotate-2', video: true },
]

function RaceCollage() {
  const viewer = useRef<HTMLDialogElement>(null)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const [selected, setSelected] = useState<number | null>(null)
  const item = selected === null ? null : media[selected]

  function move(step: number) {
    setSelected(i => i === null ? null : (i + step + media.length) % media.length)
  }

  function print(i: number) {
    const photo = media[i]
    return (
      <button key={photo.id} type="button" aria-haspopup="dialog"
        aria-label={(photo.video ? 'Play video · ' : 'Enlarge photo · ') + photo.alt}
        onClick={() => { setSelected(i); viewer.current?.showModal() }}
        className={`relative block w-full cursor-pointer bg-white p-1 pb-2 shadow-md ring-1 ring-black/10 transition-transform hover:z-10 hover:rotate-0 hover:scale-105 focus-visible:z-10 sm:p-1.5 sm:pb-3 ${photo.angle}`}>
        <Image src={`${folder}/${photo.id}.webp`} alt={photo.alt}
          width={photo.video ? 450 : i === 0 ? 1240 : 1600}
          height={photo.video ? 800 : i === 0 ? 1800 : 900}
          className="block h-auto w-full" unoptimized />
        {photo.tape && <span aria-hidden="true" className="absolute -top-1.5 left-1/2 h-3 w-[36%] -translate-x-1/2 -rotate-6 bg-[#ead49d]/80 shadow-sm sm:-top-2 sm:h-5" />}
        {photo.video && (
          <span aria-hidden="true" className="absolute left-1/2 top-1/2 grid size-7 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-black/60 text-white ring-1 ring-white/80 sm:size-10">
            <svg viewBox="0 0 20 20" className="size-4 sm:size-5" fill="currentColor"><path d="M6 3l11 7-11 7z" /></svg>
          </span>
        )}
      </button>
    )
  }

  return (
    <>
      <div className="grid grid-cols-[37fr_63fr] items-center gap-2 px-1 py-3 sm:gap-4 sm:px-3 sm:py-5">
        <div className="grid gap-2 sm:gap-3">{print(0)}{print(1)}</div>
        <div className="grid gap-2 sm:gap-4">
          {print(2)}
          <div className="grid grid-cols-3 items-center gap-1 sm:gap-2">{print(3)}{print(4)}{print(5)}</div>
        </div>
      </div>
      <dialog ref={viewer} aria-label={item?.alt ?? 'Race media'}
        className="m-auto max-h-[96dvh] w-4xl max-w-[95vw] bg-black text-white backdrop:bg-black/85"
        onKeyDownCapture={event => {
          if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return
          event.preventDefault()
          event.stopPropagation()
          if (event.target instanceof HTMLVideoElement) event.currentTarget.focus()
          move(event.key === 'ArrowLeft' ? -1 : 1)
        }}
        onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close() }}
        onClose={() => setSelected(null)}>
        <div className="flex min-h-16 items-center justify-between gap-3 px-4 text-xs">
          <span aria-live="polite">{item?.caption}</span>
          <button type="button" className="min-h-11 shrink-0 cursor-pointer underline" onClick={() => viewer.current?.close()}>Close ×</button>
        </div>
        <div className="touch-pan-y touch-pinch-zoom"
          onTouchStart={event => {
            swipe.current = null
            if (event.touches.length !== 1) return
            const { clientX: x, clientY: y } = event.touches[0]
            // Leave the native video controls and seek bar alone.
            if (item?.video && event.currentTarget.getBoundingClientRect().bottom - y < 64) return
            swipe.current = { x, y }
          }}
          onTouchCancel={() => { swipe.current = null }}
          onTouchEnd={event => {
            const start = swipe.current
            swipe.current = null
            if (!start || event.touches.length) return
            const dx = event.changedTouches[0].clientX - start.x
            const dy = event.changedTouches[0].clientY - start.y
            if (Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1)
          }}>
          {item && (item.video ? (
            <video key={item.id} src={`${folder}/${item.id}.mp4`} poster={`${folder}/${item.id}.webp`} aria-label={item.alt}
              className="h-[calc(96dvh-7.5rem)] w-full object-contain" autoPlay playsInline controls />
          ) : (
            <Image src={`${folder}/${item.id}.webp`} alt={item.alt} unoptimized
              width={item.id === 'strava' ? 1240 : 1600} height={item.id === 'strava' ? 1800 : 900}
              className="h-[calc(96dvh-7.5rem)] w-full object-contain" />
          ))}
        </div>
        <div className="flex h-14 items-center justify-center gap-5 text-xs tabular-nums">
          <button type="button" aria-label="Previous photo or video" onClick={() => move(-1)}
            className="size-11 cursor-pointer rounded-full border border-white/40 text-xl hover:bg-white/20">←</button>
          <span>{selected === null ? 0 : selected + 1} / {media.length}</span>
          <button type="button" aria-label="Next photo or video" onClick={() => move(1)}
            className="size-11 cursor-pointer rounded-full border border-white/40 text-xl hover:bg-white/20">→</button>
        </div>
      </dialog>
    </>
  )
}

export default function HalfMarathonRecap() {
  const dialog = useRef<HTMLDialogElement>(null)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    function sync() {
      const show = new URLSearchParams(window.location.search).get('recap') === 'half-marathon'
      setOpen(show)
      if (show) dialog.current?.showModal()
      else dialog.current?.close()
    }
    sync()
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  function showRecap() {
    const url = new URL(window.location.href)
    url.searchParams.set('recap', 'half-marathon')
    window.history.pushState(null, '', url)
    setOpen(true)
    dialog.current?.showModal()
  }

  function closeRecap() {
    setOpen(false)
    const url = new URL(window.location.href)
    if (url.searchParams.get('recap') === 'half-marathon') {
      url.searchParams.delete('recap')
      window.history.replaceState(null, '', url)
    }
  }

  return (
    <>
      <button type="button" aria-haspopup="dialog" aria-controls="half-marathon-recap"
        onClick={showRecap}
        className="mt-3 max-sm:min-h-11 cursor-pointer text-left font-mono text-xs underline underline-offset-2 hover:no-underline"
        data-cuelume-hover="tick" data-cuelume-toggle>
        <strong>Completed</strong> <time dateTime="2026-12-20">Dec 20, 2026</time>
        {' · Times Internet Half Marathon, Bengaluru'}
      </button>
      <dialog ref={dialog} id="half-marathon-recap" aria-labelledby="recap-title"
        className="m-auto max-h-[94dvh] w-[calc(100%-1.5rem)] max-w-2xl overflow-y-auto overscroll-contain border border-(--border) bg-(--bg) font-mono text-(--fg) backdrop:bg-black/65"
        onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close() }}
        onClose={event => {
          if (event.target === event.currentTarget) closeRecap()
        }}>
        <div>
          <div className="sticky top-0 z-20 flex items-center justify-between border-b border-(--border-soft) bg-(--bg) px-5 py-4 sm:px-8">
            <time dateTime="2026-12-20" className="text-xs uppercase tracking-widest">20 Dec 2026</time>
            <button type="button" onClick={() => dialog.current?.close()} className="-my-3 min-h-11 cursor-pointer text-xs underline underline-offset-2 hover:no-underline">Close ×</button>
          </div>
          <div className="space-y-5 p-4 sm:p-8">
            <div>
              <h3 id="recap-title" className="text-3xl font-black leading-none tracking-tight sm:text-4xl">Times Internet Half Marathon</h3>
              <p className="mt-2 text-sm text-(--muted-strong)">Bengaluru, India</p>
            </div>
            <dl className="flex justify-between gap-2 border-y border-(--border-soft) py-3 text-xs tabular-nums [&_dt]:text-(--muted-strong) [&_dd]:font-bold [&_dd]:text-sm sm:[&_dd]:text-xl">
              <div><dt>Distance</dt><dd>21.22 km</dd></div>
              <div><dt>Pace</dt><dd>8:09/km</dd></div>
              <div><dt>Time</dt><dd>2h 52m</dd></div>
            </dl>
            {open && <RaceCollage />}
            <a href="https://www.strava.com/activities/21404673135" target="_blank" rel="noopener noreferrer"
              className="inline-block text-xs underline underline-offset-2 hover:no-underline"
              data-cuelume-hover="tick" data-cuelume-toggle>
              View activity on Strava ↗
            </a>
          </div>
        </div>
      </dialog>
    </>
  )
}
