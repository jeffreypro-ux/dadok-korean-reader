import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

type AudioManifest = Record<string, string>

let manifestPromise: Promise<AudioManifest> | null = null

function loadManifest() {
  if (!manifestPromise) {
    manifestPromise = fetch(`${import.meta.env.BASE_URL}audio/manifest.json`)
      .then((response) => response.ok ? response.json() as Promise<AudioManifest> : {})
      .catch(() => ({}))
  }
  return manifestPromise
}

export function useKoreanSpeech() {
  const [activeText, setActiveText] = useState<string | null>(null)
  const [loadingText, setLoadingText] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const requestRef = useRef(0)

  const stop = useCallback(() => {
    requestRef.current += 1
    audioRef.current?.pause()
    if (audioRef.current) {
      audioRef.current.onended = null
      audioRef.current.onerror = null
      audioRef.current = null
    }
    window.speechSynthesis?.cancel()
    setActiveText(null)
    setLoadingText(null)
  }, [])

  const startBrowserSpeech = useCallback((text: string, requestId: number) => {
    if (!('speechSynthesis' in window)) {
      toast.error('当前浏览器不支持语音朗读')
      setLoadingText(null)
      return
    }
    window.speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'ko-KR'
    utterance.rate = 0.82
    utterance.onend = () => {
      if (requestRef.current === requestId) setActiveText(null)
    }
    utterance.onerror = () => {
      if (requestRef.current === requestId) setActiveText(null)
    }
    setLoadingText(null)
    setActiveText(text)
    window.speechSynthesis.speak(utterance)
  }, [])

  const speak = useCallback(async (value: string) => {
    const text = value.trim()
    if (!text) return
    if (activeText === text || loadingText === text) {
      stop()
      return
    }

    stop()
    const requestId = requestRef.current
    setLoadingText(text)
    const manifest = await loadManifest()
    if (requestRef.current !== requestId) return

    const filename = manifest[text]
    if (!filename) {
      startBrowserSpeech(text, requestId)
      return
    }

    const audio = new Audio(`${import.meta.env.BASE_URL}audio/${filename}`)
    audioRef.current = audio
    audio.onended = () => {
      if (requestRef.current === requestId) {
        setActiveText(null)
        audioRef.current = null
      }
    }
    audio.onerror = () => {
      if (requestRef.current === requestId) startBrowserSpeech(text, requestId)
    }

    try {
      setLoadingText(null)
      setActiveText(text)
      await audio.play()
    } catch {
      if (requestRef.current === requestId) startBrowserSpeech(text, requestId)
    }
  }, [activeText, loadingText, startBrowserSpeech, stop])

  useEffect(() => {
    void loadManifest()
    return stop
  }, [stop])

  return { speak, stop, activeText, loadingText }
}
