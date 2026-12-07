import type { ExerciseMediaFiles } from '../../domain/types'

// The exercise's 16:9 demonstration: small in the list, large in the detail.
// No exercise has a video yet, so for now every one shows the placeholder
// figure. When `files` arrives, the poster (the video's first frame) replaces
// it, and the large one plays the video.
export function ExerciseMedia({
  size,
  files,
}: {
  size: 'thumb' | 'large'
  files?: ExerciseMediaFiles
}) {
  const large = size === 'large'

  if (large && files?.video !== undefined)
    return (
      <video
        className="exercise-media is-large"
        src={files.video}
        poster={files.poster}
        controls
        preload="none"
      />
    )

  return (
    <div
      className={`exercise-media is-${size}`}
      role={large ? 'img' : undefined}
      aria-label={large ? 'Video demonstration, in development' : undefined}
      aria-hidden={large ? undefined : true}
    >
      {files === undefined ? (
        <svg
          className="exercise-figure"
          viewBox="0 0 60 100"
          aria-hidden="true"
        >
          <circle cx="30" cy="14" r="9" />
          <path d="M18 28h24l4 34h-8l-2 36h-8l-1-30-1 30h-8l-2-36h-8z" />
        </svg>
      ) : (
        <img className="exercise-poster" src={files.poster} alt="" />
      )}
      <span className="exercise-play" aria-hidden="true">
        <svg viewBox="0 0 12 12">
          <path d="M2.5 1.5v9l8-4.5z" fill="currentColor" />
        </svg>
      </span>
      {large && files === undefined && (
        <span className="exercise-media-tag" aria-hidden="true">
          Avatar demo · in development
        </span>
      )}
    </div>
  )
}
