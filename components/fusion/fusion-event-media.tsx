"use client"

import { useRef, useState } from "react"
import { ImageOff, Play, ZoomIn } from "lucide-react"
import { LifelineLightbox, type LifelineLightboxStart } from "@/components/lifeline/lifeline-lightbox"
import type { LifelineEventImage } from "@/components/lifeline/types"

export function FusionEventMedia({ media }: { media: LifelineEventImage }) {
  const thumbnail = useRef<HTMLButtonElement>(null)
  const [start, setStart] = useState<LifelineLightboxStart | null>(null)
  const [failed, setFailed] = useState(false)
  const Icon = media.video ? Play : ZoomIn
  const label = `${media.video ? "播放视频" : "查看图片"}：${media.alt}`

  function measure() {
    const box = thumbnail.current?.getBoundingClientRect()
    return box ? { cx: box.left + box.width / 2, cy: box.top + box.height / 2, w: box.width, h: box.height } : null
  }

  return (
    <>
      {failed ? (
        <p className="flex items-center gap-2" role="status"><ImageOff size={16} aria-hidden="true" />无法加载此媒体</p>
      ) : (
        <button
          ref={thumbnail}
          type="button"
          aria-label={label}
          aria-haspopup="dialog"
          title={label}
          className="relative mt-3 block aspect-video w-full max-w-48 cursor-zoom-in overflow-hidden rounded-md bg-zinc-900 focus-visible:outline-2 focus-visible:outline-offset-2"
          onClick={() => setStart(measure())}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={media.src} alt="" loading="lazy" decoding="async" onError={() => setFailed(true)} className="size-full object-contain" />
          <span className="absolute right-2 bottom-2 grid size-7 place-items-center rounded-full bg-black/80 text-white">
            <Icon size={15} aria-hidden="true" />
          </span>
        </button>
      )}
      {start && (
        <LifelineLightbox
          openedByClick
          photo={media}
          rotate={0}
          start={start}
          getHome={measure}
          onClosed={() => {
            setStart(null)
            thumbnail.current?.focus({ preventScroll: true })
          }}
        />
      )}
    </>
  )
}
