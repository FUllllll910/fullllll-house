import { useEffect, useRef } from 'react'
import { useArtModal } from '@/hooks/useArtModal'
import { artworks, albums, eduPhotos, tennisPhotos } from '@/data/interior'
const allCollection=[...artworks.map(a=>({src:a.big,title:a.title})),...tennisPhotos.map(a=>({src:a.big,title:a.title})),...eduPhotos.map(a=>({src:a.src,title:a.title})),...albums.map(a=>({src:a.src,title:a.title}))]
const artCollection=artworks.map(a=>({src:a.big,title:a.title,gallery:'artworks' as const}))
const tennisCollection=tennisPhotos.map(a=>({src:a.big,title:a.title,gallery:'tennis' as const}))
const pieces=(current:{gallery?:string}|null)=>current?.gallery==='artworks'?artCollection:current?.gallery==='tennis'?tennisCollection:allCollection
export default function ArtModal() {
  const current=useArtModal(s=>s.current),close=useArtModal(s=>s.close),open=useArtModal(s=>s.open)
  const ref=useRef<HTMLDivElement>(null)
  const collection=pieces(current)
  const index=collection.findIndex(a=>a.src===current?.src)
  const step=(direction:number)=>{if(index>=0)open(collection[(index+direction+collection.length)%collection.length])}
  useEffect(()=>{
    if(!current)return
    const previous=document.activeElement as HTMLElement | null
    ref.current?.querySelector<HTMLButtonElement>('button')?.focus()
    const onKey=(e:KeyboardEvent)=>{
      if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();close()}
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();e.stopImmediatePropagation();const current=useArtModal.getState().current,collection=pieces(current);const i=collection.findIndex(a=>a.src===current?.src);if(i>=0)open(collection[(i+(e.key==='ArrowRight'?1:-1)+collection.length)%collection.length])}
      if(e.key==='Tab'){const items=Array.from(ref.current?.querySelectorAll<HTMLButtonElement>('button')??[]);if(e.shiftKey&&document.activeElement===items[0]){e.preventDefault();items.at(-1)?.focus()}else if(!e.shiftKey&&document.activeElement===items.at(-1)){e.preventDefault();items[0]?.focus()}}
    }
    window.addEventListener('keydown',onKey,true)
    return()=>{window.removeEventListener('keydown',onKey,true);previous?.focus()}
  },[!!current,close,open])
  if(!current)return null
  return <div ref={ref} className="art-backdrop" role="dialog" aria-modal="true" aria-label={current.title} onClick={close}>
    <button className="art-close" onClick={close} aria-label="关闭画册">×</button>
    <figure className="art-figure" onClick={e=>e.stopPropagation()}>
      <img src={current.src} alt={current.title}/>
      <figcaption>{current.title}</figcaption>
      {index>=0&&<div className="art-controls"><button onClick={()=>step(-1)}>上一张</button><span>{index+1} / {collection.length}</span><button onClick={()=>step(1)}>下一张</button></div>}
    </figure>
  </div>
}
