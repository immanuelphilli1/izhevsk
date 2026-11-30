import { useRef, useState } from 'react'
import Icon from '../../components/ui/Icon.jsx'
import Button from '../../components/ui/Button.jsx'
import { COVER_MAX_BYTES, COVER_TYPES } from '../../data/addEvent.js'

// Figma "Upload dropzone" (131:1653). Empty: dashed drop target.
// Uploaded: preview, file details, Replace. Files stay in the browser
// (object URL); nothing is uploaded anywhere.

function formatSize(bytes) {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  return `${Math.max(1, Math.round(bytes / 1024))} KB`
}

function readImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => resolve({ url, name: file.name, size: file.size, width: img.naturalWidth, height: img.naturalHeight })
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('unreadable'))
    }
    img.src = url
  })
}

export default function Upload({ id, cover, onChange, error, onError }) {
  const inputRef = useRef(null)
  const [dragging, setDragging] = useState(false)

  const pick = () => inputRef.current?.click()

  const accept = async (file) => {
    if (!file) return
    if (!COVER_TYPES.includes(file.type)) {
      onError('Use a JPG or PNG image')
      return
    }
    if (file.size > COVER_MAX_BYTES) {
      onError('This image is over 10 MB. Try a smaller one')
      return
    }
    try {
      onChange(await readImage(file))
    } catch {
      onError('We couldn’t read this image. Try another file')
    }
  }

  const dragProps = {
    onDragOver: (e) => {
      e.preventDefault()
      e.dataTransfer.dropEffect = 'copy'
      setDragging(true)
    },
    onDragLeave: (e) => {
      if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false)
    },
    onDrop: (e) => {
      e.preventDefault()
      setDragging(false)
      accept(e.dataTransfer.files?.[0])
    },
  }

  return (
    <div data-field="cover" className="flex w-full flex-col gap-2">
      <input
        ref={inputRef}
        id={id}
        type="file"
        accept={COVER_TYPES.join(',')}
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          accept(e.target.files?.[0])
          e.target.value = ''
        }}
      />
      {cover ? (
        <div
          {...dragProps}
          className={`flex h-32 w-full items-center gap-4 rounded-lg border bg-bg-card p-4 transition-colors ${
            dragging ? 'border-border-active' : 'border-border-divider'
          }`}
        >
          <div
            role="img"
            aria-label="Cover preview"
            className="size-24 shrink-0 rounded-lg bg-cover bg-center"
            style={{ backgroundImage: `url("${cover.url}")` }}
          />
          <div className="flex min-w-0 flex-1 flex-col items-start gap-[2px]">
            <p className="w-full truncate label-md text-text-primary">{cover.name}</p>
            <p className="body-xs text-text-tertiary-alpha">
              {cover.width} × {cover.height} · {formatSize(cover.size)}
            </p>
          </div>
          <Button variant="light" size="sm" onClick={pick} aria-label={`Replace cover image ${cover.name}`}>Replace</Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={pick}
          {...dragProps}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`flex h-32 w-full cursor-pointer items-center justify-center gap-4 rounded-lg border border-dashed p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-active ${
            dragging
              ? 'border-border-active bg-fill-subtle-strong'
              : error
                ? 'border-error-content bg-fill-subtle'
                : 'border-border-primary bg-fill-subtle hover:bg-fill-subtle-strong'
          }`}
        >
          <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-bg-primary">
            <Icon name="image" size={16} className="text-text-secondary-alpha" />
          </span>
          <span className="flex min-w-0 flex-col items-start gap-[2px]">
            <span className="label-md text-text-primary">{dragging ? 'Drop the image here' : 'Upload a cover image'}</span>
            <span className="body-xs text-text-tertiary-alpha">Square works best · JPG or PNG · up to 10 MB</span>
          </span>
        </button>
      )}
      {error && <p id={`${id}-error`} role="alert" className="body-xs text-error-content">{error}</p>}
    </div>
  )
}
