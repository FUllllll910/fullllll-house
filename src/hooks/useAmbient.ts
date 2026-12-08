import { useEffect, useRef, useState } from 'react'

/** 全局音效总线：useAmbient 挂在 Hud 上，任何组件都能 import sfx 触发音效 */
let ambientMutedGlobal = true
let chimeContext: AudioContext | null = null
const listeners = new Set<(muted: boolean) => void>()

function playSfx(url: string, volume = 0.5) {
  if (ambientMutedGlobal) return
  const a = new Audio(url)
  a.volume = volume
  a.play().catch(() => {})
}

/** 交互音效：轻点击（按钮/弹窗开合）、开门 */
export const sfx = {
  click: () => playSfx('./audio/click.wav', 0.45),
  door: () => playSfx('./audio/door.wav', 0.55),
  chime: () => {
    if (ambientMutedGlobal) return
    try {
      chimeContext ??= new AudioContext()
      const context = chimeContext
      void context.resume().then(() => {
        if (ambientMutedGlobal) return
        ;[880, 1174.66, 1567.98].forEach((hz, i) => {
          const voice=context.createOscillator(), gain=context.createGain(), at=context.currentTime+i*.055
          voice.type='sine';voice.frequency.value=hz
          gain.gain.setValueAtTime(0,at);gain.gain.linearRampToValueAtTime(.035,at+.008);gain.gain.exponentialRampToValueAtTime(.0001,at+1.5)
          voice.connect(gain);gain.connect(context.destination);voice.start(at);voice.stop(at+1.6)
          voice.onended=()=>{voice.disconnect();gain.disconnect()}
        })
      }).catch(()=>{})
    } catch { /* The visual chime still works without browser audio permission. */ }
  },
}

/**
 * 环境音效（海浪）：浏览器要求首次手势后才能出声，
 * 因此默认静音，等用户首次点击/按键后自动开播；
 * 也可以通过 HUD 按钮手动开关。音量压到很低，只作氛围底噪。
 */
export function useAmbient() {
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [muted, setMuted] = useState(true)
  const startedRef = useRef(false)

  useEffect(() => {
    const sync = (m: boolean) => setMuted(m)
    listeners.add(sync)
    return () => {
      listeners.delete(sync)
    }
  }, [])

  useEffect(() => {
    const el = new Audio('./audio/waves.wav')
    el.loop = true
    el.volume = 0.15
    audioRef.current = el

    const tryStart = () => {
      if (startedRef.current) return
      el.play()
        .then(() => {
          startedRef.current = true
          setMuted(false)
          window.removeEventListener('pointerdown', tryStart)
          window.removeEventListener('keydown', tryStart)
        })
        .catch(() => {
          /* 仍未到允许播放的时机，等下一次手势 */
        })
    }
    window.addEventListener('pointerdown', tryStart)
    window.addEventListener('keydown', tryStart)

    return () => {
      window.removeEventListener('pointerdown', tryStart)
      window.removeEventListener('keydown', tryStart)
      el.pause()
      el.src = ''
    }
  }, [])

  useEffect(() => {
    ambientMutedGlobal = muted
  }, [muted])

  const toggle = () => {
    const el = audioRef.current
    if (!el) return
    if (muted) {
      el.play()
        .then(() => {
          startedRef.current = true
          setMuted(false)
          listeners.forEach((fn) => fn(false))
        })
        .catch(() => {})
    } else {
      el.pause()
      setMuted(true)
      listeners.forEach((fn) => fn(true))
    }
  }

  return { muted, toggle }
}
