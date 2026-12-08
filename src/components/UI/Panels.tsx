import { useEffect, useRef } from 'react'
import { profile } from '@/data/profile'
import { projects, internship, type Project } from '@/data/projects'
import { SECTION_META, useStore, type SectionId } from '@/hooks/useStore'
import { ContactForm } from './ContactForm'

/** 面板外壳：分体式标题（中文左 / 英文右）+ 关闭按钮 */
function PanelShell({
  id,
  children,
  wide = false,
  fallback = false,
}: {
  id: Exclude<SectionId, 'home'>
  children: React.ReactNode
  wide?: boolean
  fallback?: boolean
}) {
  const setPanelOpen = useStore((s) => s.setPanelOpen)
  const ref = useRef<HTMLDivElement>(null)
  const meta = SECTION_META[id]

  // 面板打开时把焦点移进去（键盘/读屏用户）
  useEffect(() => {
    ref.current?.querySelector<HTMLElement>('a, button, input, textarea')?.focus({ preventScroll: true })
  }, [id])

  return (
    <div
      ref={ref}
      key={id}
      className={fallback
        ? 'panel scene-fallback-panel panel-enter pointer-events-auto flex flex-col'
        : `panel panel-enter pointer-events-auto absolute z-20 flex h-[min(86dvh,760px)] flex-col
          bottom-0 inset-x-0 rounded-t-lg p-5 pb-8
          md:bottom-auto md:inset-x-auto md:right-6 md:top-[calc(50%-min(43dvh,380px))] md:rounded-none md:p-7
          ${wide ? 'md:w-[min(680px,92vw)]' : 'md:w-[min(560px,92vw)]'}
          max-md:h-[min(78dvh,680px)]`}
      role="dialog"
      aria-label={`${meta.zh}面板`}
    >
      {/* 分体式标题 */}
      <div className="mb-5 flex items-end justify-between gap-4 border-b border-white/10 pb-4">
        <h2 className="display-type text-3xl text-[#f1e9f4] md:text-4xl">{meta.zh}</h2>
        <span className="overline-type" style={{ color: '#c8b1e2' }}>
          {meta.en}
        </span>
        <button
          onClick={() => setPanelOpen(false)}
          className="ml-auto border border-white/15 px-2 py-0.5 text-sm leading-none text-[#b8b4c8] transition-colors hover:border-[#c8b1e2]/60 hover:text-[#ebebeb]"
          aria-label="关闭面板"
          title="关闭（Esc）"
        >
          ✕
        </button>
      </div>

      <div className="panel-scroll min-h-0 flex-1 overflow-y-auto pr-1">{children}</div>
    </div>
  )
}

/* ──────────────────────── 各章节内容 ──────────────────────── */

function AboutContent() {
  return (
    <div className="flex flex-col gap-4 text-sm leading-relaxed text-[#cfd8dc]">
      {profile.bio.map((p, i) => (
        <p key={i}>{p}</p>
      ))}
      <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 border-t border-white/10 pt-4 text-xs">
        <dt className="overline-type" style={{ fontSize: 9 }}>坐标</dt>
        <dd>{profile.location}</dd>
        <dt className="overline-type" style={{ fontSize: 9 }}>邮箱</dt>
        <dd>
          <a className="link-line" href={`mailto:${profile.email}`}>{profile.email}</a>
        </dd>
      </dl>
      <div className="border-t border-white/10 pt-4">
        <h3 className="overline-type mb-2.5" style={{ color: '#c8b1e2' }}>荣誉奖项 / HONORS</h3>
        <ul className="flex flex-col gap-1.5 text-xs">
          {profile.achievements.map((a) => (
            <li key={a} className="flex gap-2">
              <span style={{ color: '#c8b1e2' }}>·</span>
              <span>{a}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="border-t border-white/10 pt-4">
        <h3 className="overline-type mb-2.5" style={{ color: '#c8b1e2' }}>校园经历 / CAMPUS</h3>
        <ul className="flex flex-col gap-1.5 text-xs">
          {profile.campus.map((c) => (
            <li key={c} className="flex gap-2">
              <span style={{ color: '#c8b1e2' }}>·</span>
              <span>{c}</span>
            </li>
          ))}
        </ul>
      </div>
      <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-4">
        {profile.socials.map((s) => (
          <li key={s.id}>
            <a className="link-line text-xs" href={s.url} target="_blank" rel="noopener noreferrer">
              {s.label} ↗
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

/** 项目卡片（项目面板与实习面板共用） */
function ProjectCard({ p }: { p: Project }) {
  return (
    <article className="project-card" style={{ ['--card-accent' as string]: p.accent }}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-base font-bold text-[#ebebeb]">{p.title}</h3>
        <span className="text-[10px] tracking-[0.2em] text-[#b8b4c8]">{p.year}</span>
      </div>
      <p className="mt-0.5 text-xs" style={{ color: p.accent }}>{p.subtitle}</p>
      <p className="mt-2 text-xs leading-relaxed text-[#b9c6cc]">{p.description}</p>
      <ul className="mt-3 flex flex-wrap gap-1.5">
        {p.stack.map((t) => (
          <li key={t} className="border border-white/10 px-2 py-0.5 text-[10px] text-[#b8b4c8]">
            {t}
          </li>
        ))}
      </ul>
      {p.link && (
        <a
          href={p.link.url}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-1 border px-2.5 py-1 text-[11px] transition-colors hover:bg-white/5"
          style={{ color: p.accent, borderColor: `${p.accent}66` }}
        >
          {p.link.label} ↗
        </a>
      )}
    </article>
  )
}

function ProjectsContent() {
  return (
    <ul className="flex flex-col gap-3">
      {projects.map((p) => (
        <li key={p.id}>
          <ProjectCard p={p} />
        </li>
      ))}
    </ul>
  )
}

function InternshipContent() {
  return (
    <div className="flex flex-col gap-4">
      <header className="border-b border-white/10 pb-3">
        <h3 className="text-base font-bold text-[#ebebeb]">{internship.company}</h3>
        <p className="mt-1 text-xs text-[#b8b4c8]">
          {internship.role} · {internship.period}
        </p>
      </header>
      <ul className="flex flex-col gap-3">
        {internship.projects.map((p) => (
          <li key={p.id}>
            <ProjectCard p={p} />
          </li>
        ))}
      </ul>
    </div>
  )
}

function SkillsContent() {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-xs leading-relaxed text-[#b8b4c8]">
        篝火旁围坐着我常用的工具与技艺——每一根柴都来自真实项目。
      </p>
      {profile.skills.map((g) => (
        <section key={g.group}>
          <h3 className="overline-type mb-3" style={{ color: '#c8b1e2' }}>{g.group}</h3>
          <ul className="flex flex-wrap gap-2">
            {g.items.map((s) => (
              <li
                key={s}
                className="border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-[#ebebeb]"
              >
                {s}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

function ContactContent() {
  return (
    <div className="flex flex-col gap-6">
      <p className="text-sm leading-relaxed text-[#cfd8dc]">
        想聊聊合作、闲聊技术，或者只是向岛上寄张明信片？写点什么，放进门口那只红色信箱。
      </p>
      <a
        href={`mailto:${profile.email}`}
        className="link-line display-type inline-block break-all text-2xl normal-case tracking-normal text-[#f1e9f4] md:text-3xl"
        style={{ letterSpacing: '-0.01em' }}
      >
        {profile.email}
      </a>
      <ContactForm />
      <ul className="flex flex-wrap gap-x-5 gap-y-2 border-t border-white/10 pt-4">
        {profile.socials.map((s) => (
          <li key={s.id}>
            <a className="link-line text-xs" href={s.url} target="_blank" rel="noopener noreferrer">
              {s.label} ↗
            </a>
          </li>
        ))}
      </ul>
    </div>
  )
}

/* ──────────────────────── 面板调度 ──────────────────────── */

const CONTENT: Record<Exclude<SectionId, 'home'>, { el: () => React.ReactNode; wide?: boolean }> = {
  about: { el: AboutContent },
  projects: { el: ProjectsContent, wide: true },
  internship: { el: InternshipContent, wide: true },
  skills: { el: SkillsContent },
  contact: { el: ContactContent, wide: true },
}

/** 当前章节对应的内容面板（首页无面板） */
export function SectionPanel() {
  const section = useStore((s) => s.section)
  const panelOpen = useStore((s) => s.panelOpen)
  const sceneStatus = useStore((s) => s.sceneStatus)
  const mode = useStore((s) => s.mode)
  const setPanelOpen = useStore((s) => s.setPanelOpen)
  const setSection = useStore((s) => s.setSection)

  if ((section==='internship'&&sceneStatus==='ready') || sceneStatus === 'loading' || section === 'home' || mode !== 'exterior') return null
  const fallback = sceneStatus === 'error'
  if (!panelOpen) {
    if (!fallback) return null
    // 二维模式下即使收起面板，也保留明确的当前章节与恢复入口。
    return (
      <div className="fallback-panel-layout">
        <div className="panel pointer-events-auto w-[min(520px,100%)] p-7 text-center md:p-9" role="region" aria-label={`${SECTION_META[section].zh}章节已收起`}>
          <p className="overline-type" style={{ color: '#c8b1e2' }}>{SECTION_META[section].en}</p>
          <h2 className="display-type mt-3 text-4xl text-[#f1e9f4]">{SECTION_META[section].zh}</h2>
          <p className="mt-4 text-sm leading-relaxed text-[#b9c6cc]">面板已收起。你可以继续阅读当前章节，或从顶部导航前往其他内容。</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button type="button" className="btn-solid" onClick={() => setPanelOpen(true)}>继续阅读</button>
            <button type="button" className="panel px-5 py-3 text-xs text-[#f1e9f4]" onClick={() => setSection('home')}>返回首页</button>
          </div>
        </div>
      </div>
    )
  }
  const entry = CONTENT[section]
  const Content = entry.el

  const panel = (
    <PanelShell id={section} wide={entry.wide} fallback={fallback}>
      <Content />
    </PanelShell>
  )
  return fallback ? <div className="fallback-panel-layout">{panel}</div> : panel
}
