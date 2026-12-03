import { useState, type ReactNode } from 'react'
import { formatRange } from '../lib/parser/dates'
import type { DateRange, Education, Experience, ExtraSection, Project, Resume, SkillGroup } from '../lib/types'
import { BulletList, ChipInput, IconButton, TextArea, TextField } from './fields'

type Patch = (fn: (r: Resume) => Resume) => void

const newId = () => crypto.randomUUID().slice(0, 8)

/** Parse the free-text date field back into a range ("May 2024 – Present"). */
function toRange(text: string): DateRange | null {
  const t = text.trim()
  if (!t) return null
  const [start, end = start] = t.split(/\s*[–—-]\s*|\s+to\s+/)
  return { start, end, current: /present|current|now/i.test(end) }
}

function updateAt<T extends { id: string }>(list: T[], id: string, patch: Partial<T>): T[] {
  return list.map((x) => (x.id === id ? { ...x, ...patch } : x))
}

function moveBy<T extends { id: string }>(list: T[], id: string, delta: number): T[] {
  const i = list.findIndex((x) => x.id === id)
  const j = i + delta
  if (i < 0 || j < 0 || j >= list.length) return list
  const next = [...list]
  ;[next[i], next[j]] = [next[j], next[i]]
  return next
}

export function Section({
  id,
  title,
  count,
  onAdd,
  addLabel,
  children,
}: {
  id: string
  title: string
  count?: number
  onAdd?: () => void
  addLabel?: string
  children: ReactNode
}) {
  return (
    <section className="panel" id={id} aria-labelledby={`${id}-h`}>
      <header className="panel-head">
        <h2 id={`${id}-h`}>
          {title}
          {count !== undefined && <span className="count">{count}</span>}
        </h2>
        {onAdd && (
          <button type="button" className="ghost sm" onClick={onAdd}>
            + {addLabel}
          </button>
        )}
      </header>
      {children}
    </section>
  )
}

function EntryCard<T extends { id: string }>({
  list,
  item,
  title,
  onList,
  children,
}: {
  list: T[]
  item: T
  title: string
  onList: (l: T[]) => void
  children: ReactNode
}) {
  const i = list.indexOf(item)
  return (
    <article className="entry">
      <div className="entry-tools">
        <IconButton label={`Move ${title} up`} disabled={i === 0} onClick={() => onList(moveBy(list, item.id, -1))}>
          ↑
        </IconButton>
        <IconButton label={`Move ${title} down`} disabled={i === list.length - 1} onClick={() => onList(moveBy(list, item.id, 1))}>
          ↓
        </IconButton>
        <IconButton label={`Delete ${title}`} onClick={() => onList(list.filter((x) => x.id !== item.id))}>
          ×
        </IconButton>
      </div>
      {children}
    </article>
  )
}

const Empty = ({ children }: { children: ReactNode }) => <p className="empty-note">{children}</p>

export function Editor({ resume, patch }: { resume: Resume; patch: Patch }) {
  const c = resume.contact
  const setContact = (p: Partial<Resume['contact']>) => patch((r) => ({ ...r, contact: { ...r.contact, ...p } }))
  const setList =
    <K extends 'skills' | 'experience' | 'projects' | 'education' | 'extras'>(key: K) =>
    (list: Resume[K]) =>
      patch((r) => ({ ...r, [key]: list }))

  const setSkills = setList('skills')
  const setExp = setList('experience')
  const setProj = setList('projects')
  const setEdu = setList('education')
  const setExtras = setList('extras')

  return (
    <div className="editor">
      <Section id="contact" title="Contact">
        <div className="grid2">
          <TextField label="Full name" value={c.name} onChange={(name) => setContact({ name })} />
          <TextField label="Email" type="email" value={c.email} onChange={(email) => setContact({ email })} />
          <TextField label="Headline" value={c.headline} onChange={(headline) => setContact({ headline })} className="span2" />
          <TextField label="Phone" type="tel" value={c.phone} onChange={(phone) => setContact({ phone })} />
          <TextField label="Location" value={c.location} onChange={(location) => setContact({ location })} />
        </div>
        <div className="links">
          {c.links.map((l, i) => (
            <div className="link-row" key={i}>
              <TextField
                label="Label"
                value={l.label}
                onChange={(label) => setContact({ links: c.links.map((x, j) => (j === i ? { ...x, label } : x)) })}
              />
              <TextField
                label="URL"
                type="url"
                value={l.url}
                onChange={(url) => setContact({ links: c.links.map((x, j) => (j === i ? { ...x, url } : x)) })}
              />
              <IconButton label={`Delete link ${l.label}`} onClick={() => setContact({ links: c.links.filter((_, j) => j !== i) })}>
                ×
              </IconButton>
            </div>
          ))}
          <button type="button" className="link-btn" onClick={() => setContact({ links: [...c.links, { label: 'Website', url: '' }] })}>
            + Add link
          </button>
        </div>
      </Section>

      <Section id="summary" title="Summary">
        <TextArea label="Professional summary" hideLabel value={resume.summary} onChange={(summary) => patch((r) => ({ ...r, summary }))} placeholder="2–3 lines on who you are and what you build." />
      </Section>

      <Section
        id="skills"
        title="Skills"
        count={resume.skills.reduce((n, g) => n + g.skills.length, 0)}
        onAdd={() => setSkills([...resume.skills, { id: newId(), category: 'New group', skills: [] }])}
        addLabel="Group"
      >
        {resume.skills.length === 0 && <Empty>No skills found. Add a group like "Languages".</Empty>}
        {resume.skills.map((g: SkillGroup) => (
          <div className="skill-group" key={g.id}>
            <div className="skill-head">
              <TextField label="Group" value={g.category} onChange={(category) => setSkills(updateAt(resume.skills, g.id, { category }))} />
              <IconButton label={`Delete group ${g.category}`} onClick={() => setSkills(resume.skills.filter((x) => x.id !== g.id))}>
                ×
              </IconButton>
            </div>
            <ChipInput label={g.category} items={g.skills} onChange={(skills) => setSkills(updateAt(resume.skills, g.id, { skills }))} />
          </div>
        ))}
      </Section>

      <Section
        id="experience"
        title="Experience"
        count={resume.experience.length}
        addLabel="Role"
        onAdd={() =>
          setExp([...resume.experience, { id: newId(), title: '', company: '', location: '', dates: null, bullets: [''] }])
        }
      >
        {resume.experience.length === 0 && <Empty>No roles found. Internships and freelance work count too.</Empty>}
        {resume.experience.map((e: Experience) => (
          <EntryCard key={e.id} list={resume.experience} item={e} title={e.title || 'role'} onList={setExp}>
            <div className="grid2">
              <TextField label="Title" value={e.title} onChange={(title) => setExp(updateAt(resume.experience, e.id, { title }))} />
              <TextField label="Company" value={e.company} onChange={(company) => setExp(updateAt(resume.experience, e.id, { company }))} />
              <TextField label="Location / details" value={e.location} onChange={(location) => setExp(updateAt(resume.experience, e.id, { location }))} />
              <DateField value={e.dates} onChange={(dates) => setExp(updateAt(resume.experience, e.id, { dates }))} />
            </div>
            <BulletList label="Achievement" items={e.bullets} onChange={(bullets) => setExp(updateAt(resume.experience, e.id, { bullets }))} />
          </EntryCard>
        ))}
      </Section>

      <Section
        id="projects"
        title="Projects"
        count={resume.projects.length}
        addLabel="Project"
        onAdd={() => setProj([...resume.projects, { id: newId(), name: '', description: '', tech: [], bullets: [''] }])}
      >
        {resume.projects.length === 0 && <Empty>No projects found.</Empty>}
        {resume.projects.map((p: Project) => (
          <EntryCard key={p.id} list={resume.projects} item={p} title={p.name || 'project'} onList={setProj}>
            <div className="grid2">
              <TextField label="Name" value={p.name} onChange={(name) => setProj(updateAt(resume.projects, p.id, { name }))} />
              <TextField label="One-liner" value={p.description} onChange={(description) => setProj(updateAt(resume.projects, p.id, { description }))} />
            </div>
            <div className="field">
              <span className="label">Tech</span>
              <ChipInput label={`${p.name} tech`} items={p.tech} onChange={(tech) => setProj(updateAt(resume.projects, p.id, { tech }))} />
            </div>
            <BulletList label="Highlight" items={p.bullets} onChange={(bullets) => setProj(updateAt(resume.projects, p.id, { bullets }))} />
          </EntryCard>
        ))}
      </Section>

      <Section
        id="education"
        title="Education"
        count={resume.education.length}
        addLabel="Degree"
        onAdd={() => setEdu([...resume.education, { id: newId(), degree: '', school: '', details: '', dates: null }])}
      >
        {resume.education.length === 0 && <Empty>No education found.</Empty>}
        {resume.education.map((e: Education) => (
          <EntryCard key={e.id} list={resume.education} item={e} title={e.degree || 'degree'} onList={setEdu}>
            <div className="grid2">
              <TextField label="Degree" value={e.degree} onChange={(degree) => setEdu(updateAt(resume.education, e.id, { degree }))} />
              <TextField label="School" value={e.school} onChange={(school) => setEdu(updateAt(resume.education, e.id, { school }))} />
              <TextField label="Details (grade, board…)" value={e.details} onChange={(details) => setEdu(updateAt(resume.education, e.id, { details }))} />
              <DateField value={e.dates} onChange={(dates) => setEdu(updateAt(resume.education, e.id, { dates }))} />
            </div>
          </EntryCard>
        ))}
      </Section>

      {resume.extras.map((x: ExtraSection) => (
        <Section key={x.id} id={`extra-${x.id}`} title={x.title} count={x.items.length}>
          <BulletList label={`${x.title} item`} items={x.items} onChange={(items) => setExtras(updateAt(resume.extras, x.id, { items }))} />
        </Section>
      ))}
    </div>
  )
}

/** Keeps the typed text locally so partial input ("May 2024 –") isn't reformatted mid-typing. */
function DateField({ value, onChange }: { value: DateRange | null; onChange: (d: DateRange | null) => void }) {
  const [draft, setDraft] = useState(() => formatRange(value))
  return (
    <TextField
      label="Dates"
      placeholder="May 2024 – Present"
      value={draft}
      onChange={(t) => {
        setDraft(t)
        onChange(toRange(t))
      }}
    />
  )
}
