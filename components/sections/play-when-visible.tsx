"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"

type PlayWhenVisibleProps = {
  children: ReactNode
  className?: string
}

// Pausa el ciclo fuera de pantalla para no animar una seccion que no se esta viendo.
export function PlayWhenVisible({ children, className }: PlayWhenVisibleProps) {
  const elementRef = useRef<HTMLDivElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [hasPlayed, setHasPlayed] = useState(false)

  useEffect(() => {
    const element = elementRef.current
    if (!element) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting && entry.intersectionRatio >= 0.25
        if (visible) setHasPlayed(true)
        setIsPlaying(visible)
      },
      { threshold: 0.25 },
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={elementRef}
      data-playing={isPlaying ? "true" : "false"}
      data-activated={hasPlayed ? "true" : "false"}
      className={`walking-loop ${className ?? ""}`}
    >
      {children}
    </div>
  )
}
