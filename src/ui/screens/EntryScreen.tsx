import { useEffect, useRef, useState } from 'react'

import bodyFront from '../../assets/body-front.webp'
import { regions } from '../../domain/regions'
import { PrimaryButton } from '../components/PrimaryButton'
import { CASE_STUDY_URL } from '../links'

// The entry screen: one floating card with the demo notice and the start
// button, over a softly blurred body (a hint of what comes next). Everything
// else (what Mappa does, the regions, the case study, the credit) is one tap
// away behind the (i) button, so the first screen asks for one decision only.
export function EntryScreen({ onStart }: { onStart: () => void }) {
  const [aboutOpen, setAboutOpen] = useState(false)

  return (
    <div className="entry-stage">
      <div className="entry-backdrop" aria-hidden="true">
        <img src={bodyFront} alt="" />
      </div>

      <header className="entry-top">
        <span className="entry-brand">Mappa</span>
        <button
          type="button"
          className="entry-info"
          aria-label="About Mappa"
          aria-haspopup="dialog"
          onClick={() => setAboutOpen(true)}
        >
          <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
            <circle
              cx="10"
              cy="10"
              r="8.5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
            />
            <path
              d="M10 9v5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <circle cx="10" cy="6.2" r="1.1" fill="currentColor" />
          </svg>
        </button>
      </header>

      <main className="entry-card" aria-labelledby="entry-title">
        <svg
          className="entry-shield"
          width="22"
          height="22"
          viewBox="0 0 16 16"
          aria-hidden="true"
        >
          <path
            d="M8 1.5 2.5 3.5v4c0 3.2 2.3 5.9 5.5 7 3.2-1.1 5.5-3.8 5.5-7v-4z"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.4"
          />
        </svg>
        <h1 id="entry-title" className="entry-title">
          Portfolio demo, not for clinical use
        </h1>
        <p className="entry-notice">
          It doesn&apos;t diagnose and isn&apos;t a substitute for a healthcare
          professional. Nothing you enter is stored or sent.
        </p>
        <PrimaryButton onClick={onStart}>I understand, start</PrimaryButton>
      </main>

      <AboutDialog open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </div>
  )
}

// What used to fill the entry screen, now in a sheet (phone) or a centred box
// (from 768 px). Same <dialog> pattern as the region list: the × closes it,
// and so do Escape and a tap outside it.
function AboutDialog({
  open,
  onClose,
}: {
  open: boolean
  onClose: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleRef = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (dialog === null) return
    if (open && !dialog.open) {
      dialog.showModal()
      titleRef.current?.focus()
    }
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className="list-dialog about-dialog"
      aria-labelledby="about-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div className="list-dialog-body">
        <div className="list-dialog-head">
          <h2
            id="about-title"
            className="panel-title"
            ref={titleRef}
            tabIndex={-1}
          >
            About Mappa
          </h2>
          <button
            type="button"
            className="sheet-close"
            aria-label="Close"
            onClick={onClose}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path
                d="M2 2l10 10M12 2L2 12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>
        <div className="about-body">
          <p className="about-lede">
            A physio&apos;s reasoning, turned into an exercise plan. Pick where
            it hurts on a body map, answer a short safety screen and a few
            questions on how irritable it is, and get the exercises for your
            starting level. It takes about 2 minutes.
          </p>
          <p className="entry-available">
            Available now: {regions.map((region) => region.name).join(' · ')}
          </p>
          <a
            className="about-link"
            href={CASE_STUDY_URL}
            target="_blank"
            rel="noreferrer"
          >
            Read the case study ↗
          </a>
          <p className="app-footer">
            Designed by Raúl Escoriza, physiotherapist and Android developer.
          </p>
        </div>
      </div>
    </dialog>
  )
}
