import { regions } from '../../domain/regions'
import { PrimaryButton } from '../components/PrimaryButton'
import { CASE_STUDY_URL } from '../links'

export function EntryScreen({ onStart }: { onStart: () => void }) {
  return (
    <main className="app entry">
      <p className="entry-brand">Mappa</p>
      <h1 className="screen-title">
        A physio&apos;s reasoning, turned into an exercise plan
      </h1>
      <p className="entry-lede">
        Pick where it hurts on a body map, answer a short safety screen and a
        few questions on how irritable it is, and get a starting exercise level
        with weekly check-ins. It takes about 2 minutes.
      </p>
      <p className="entry-available">
        Available now: {regions.map((region) => region.name).join(' · ')}
      </p>

      <section
        className="card entry-notice"
        aria-labelledby="entry-notice-title"
      >
        <h2 id="entry-notice-title" className="entry-notice-title">
          Portfolio demo, not for clinical use
        </h2>
        <ul className="entry-notice-list">
          <li>
            It does not diagnose and is not a substitute for an assessment by a
            healthcare professional.
          </li>
          <li>Don&apos;t use it to decide how to treat your own pain.</li>
          <li>Nothing you enter is stored or sent.</li>
        </ul>
      </section>

      <PrimaryButton onClick={onStart}>Start the demo</PrimaryButton>
      <a
        className="entry-link"
        href={CASE_STUDY_URL}
        target="_blank"
        rel="noreferrer"
      >
        Read the case study ↗
      </a>

      <p className="app-footer">
        Designed by Raúl Escoriza, physiotherapist and Android developer.
      </p>
    </main>
  )
}
