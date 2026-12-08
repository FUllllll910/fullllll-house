import { artworks } from '@/data/interior'
import { useArtModal } from '@/hooks/useArtModal'
import { useEffect, useRef } from 'react'
import { useObjectStory } from '@/hooks/useObjectStory'
import { objectStories } from '@/data/objectStories'

/** The same content is reachable by real objects, keyboard and the 2D fallback. */
export function ObjectStoryPanel() {
  const selected = useObjectStory(s => s.selected), close = useObjectStory(s => s.close), open = useObjectStory(s => s.open)
  const ref = useRef<HTMLDivElement>(null)
  const story = objectStories.find(s => s.id === selected)
  useEffect(() => {
    if (!selected) return
    const previous = document.activeElement as HTMLElement | null
    ref.current?.querySelector<HTMLButtonElement>('button')?.focus()
    const key = (e: KeyboardEvent) => {
      if(e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); close() }
      if(e.key === 'Tab') {
        const items = Array.from(ref.current?.querySelectorAll<HTMLElement>('button,a[href]') ?? [])
        if(e.shiftKey && document.activeElement === items[0]) { e.preventDefault(); items.at(-1)?.focus() }
        else if(!e.shiftKey && document.activeElement === items.at(-1)) { e.preventDefault(); items[0]?.focus() }
      }
    }
    window.addEventListener('keydown',key,true)
    return () => {window.removeEventListener('keydown',key,true); previous?.focus()}
  },[selected,close])
  if(!selected) return null
  return <div className="object-backdrop" onClick={close}>
    <div ref={ref} className="object-paper" role="dialog" aria-modal="true" aria-labelledby="object-title" onClick={e=>e.stopPropagation()}>
      <button className="object-close" onClick={close} aria-label="合上手记">×</button>
      <p className="object-kicker">{story?.kicker ?? 'HOUSE NOTES · 小屋里的故事'}</p>
      <h2 id="object-title">{story?.title ?? '每件物品，都有一点故事。'}</h2>
      {story ? <>
        {story.paragraphs.map((p,i)=><p key={i} className="object-copy">{p}</p>)}
        {story.tags && <ul className="object-tags">{story.tags.map(t=><li key={t}>{t}</li>)}</ul>}
        {story.link && <a className="object-link" href={story.link.url} target="_blank" rel="noreferrer">{story.link.label}</a>}
        <button className="object-back" onClick={()=>open('index')}>翻看其他手记</button>
      </> : <><p className="object-copy">屋外有作品与花园手记，屋内的杯子、书籍和证书也可以点开。你也可以从这里直接阅读。</p><div className="object-index">{objectStories.map(s=><button key={s.id} onClick={()=>open(s.id)}><span>{s.label}</span><small>{s.kicker}</small></button>)}</div><h3 className="object-gallery-title">绘画与生活片段</h3><div className="object-gallery">{artworks.slice(0,4).map(a=><button key={a.id} onClick={()=>{close();useArtModal.getState().open({src:a.big,title:a.title})}} aria-label={`查看画作：${a.title}`}><img src={a.src} alt={a.title}/></button>)}</div><p className="object-copy">打开画册后，可以连续翻看绘画、照片和喜欢的专辑。</p></>}
    </div>
  </div>
}
