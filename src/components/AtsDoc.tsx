import { formatRange } from '../lib/parser/dates'
import type { Resume } from '../lib/types'

/**
 * Plain single-column resume for printing to PDF. No tables, icons, columns or
 * graphics, so applicant tracking systems read the text in order. It is hidden
 * on screen and shown only by the print stylesheet.
 */
export function AtsDoc({ resume }: { resume: Resume }) {
  const { contact } = resume
  const contactLine = [contact.email, contact.phone, contact.location, ...contact.links.map((l) => l.url)].filter(Boolean).join(' | ')
  return (
    <article className="ats-doc" aria-label="ATS resume preview">
      <h1>{contact.name}</h1>
      {contact.headline && <p>{contact.headline}</p>}
      {contactLine && <p>{contactLine}</p>}

      {resume.summary && (
        <section>
          <h2>Summary</h2>
          <p>{resume.summary}</p>
        </section>
      )}

      {resume.skills.length > 0 && (
        <section>
          <h2>Skills</h2>
          {resume.skills.map((g) => (
            <p key={g.id}>
              <strong>{g.category}:</strong> {g.skills.join(', ')}
            </p>
          ))}
        </section>
      )}

      {resume.experience.length > 0 && (
        <section>
          <h2>Experience</h2>
          {resume.experience.map((e) => (
            <div key={e.id} className="ats-item">
              <h3>
                {e.title}
                {e.company && ` · ${e.company}`}
                {e.location && `, ${e.location}`}
              </h3>
              {e.dates && <p>{formatRange(e.dates)}</p>}
              <ul>
                {e.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {resume.projects.length > 0 && (
        <section>
          <h2>Projects</h2>
          {resume.projects.map((p) => (
            <div key={p.id} className="ats-item">
              <h3>{p.name}</h3>
              {p.tech.length > 0 && <p>{p.tech.join(', ')}</p>}
              <ul>
                {p.bullets.map((b, i) => (
                  <li key={i}>{b}</li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      {resume.education.length > 0 && (
        <section>
          <h2>Education</h2>
          {resume.education.map((ed) => (
            <p key={ed.id}>
              <strong>{ed.degree}</strong>, {ed.school}
              {ed.dates && ` (${formatRange(ed.dates)})`}
              {ed.details && ` · ${ed.details}`}
            </p>
          ))}
        </section>
      )}

      {resume.extras.map((x) => (
        <section key={x.id}>
          <h2>{x.title}</h2>
          <ul>
            {x.items.map((it, i) => (
              <li key={i}>{it}</li>
            ))}
          </ul>
        </section>
      ))}
    </article>
  )
}
